use std::collections::BTreeSet;
use std::env;
use std::fs;
use std::path::PathBuf;
use std::sync::{OnceLock, RwLock};

use chrono::Utc;
use serde::{Deserialize, Serialize};

const DEFAULT_VERSION: &str = "2026.12.06.1";

const DEFAULT_AD_DOMAINS: &[&str] = &[
    "acscdn.com",
    "adsco.re",
    "c.adsco.re",
    "4.adsco.re",
    "6.adsco.re",
    "cocleaqueme.com",
    "es.cocleaqueme.com",
    "displayvertising.com",
    "www.displayvertising.com",
    "holaraphraus.com",
    "35471.holaraphraus.com",
    "inkvm.com",
    "janitorprecisiontrio.com",
    "llvpn.com",
    "luugy.com",
    "mizuslot.pro",
    "mon.clpp.enomotia.com",
    "rtmark.net",
    "my.rtmark.net",
    "testerbro.com",
    "v.testerbro.com",
    "theaddlinfaing.com",
    "usrpubtrck.com",
];

const DEFAULT_CANDIDATE_DOMAINS: &[&str] = &[
    "29942327-35471-ex.theaddlinfaing.com",
    "prd.jwpltx.com",
];

const DEFAULT_PROTECTED_DOMAINS: &[&str] = &[
    "vidara.to",
    "vidara.so",
    "vidaraa.cc",
    "vabiou.com",
    "playmogo.com",
    "streamtape.com",
    "streamtape.to",
    "dood.to",
    "doodstream.com",
    "jwpcdn.com",
    "ssl.p.jwpcdn.com",
    "u9gbsaiobg.com",
    "s1q2105.com",
    "ibb.co.com",
    "postimg.cc",
];

#[derive(Debug, Clone, Deserialize)]
#[serde(rename_all = "camelCase")]
struct RawRulesFile {
    version: Option<String>,
    #[serde(default)]
    verified_domains: Vec<String>,
    #[serde(default)]
    candidate_domains: Vec<String>,
    #[serde(default)]
    protected_video_domains: Vec<String>,
}

#[derive(Debug, Clone, Serialize)]
#[serde(rename_all = "camelCase")]
pub struct AdblockRules {
    pub version: String,
    pub updated_at: String,
    pub verified_count: usize,
    pub candidate_count: usize,
    pub verified_domains: Vec<String>,
    pub candidate_domains: Vec<String>,
    pub protected_video_domains: Vec<String>,
    pub referrer_policy: &'static str,
    pub source: String,
}

static RULES_CACHE: OnceLock<RwLock<AdblockRules>> = OnceLock::new();

pub fn normalize_and_validate_hostname(raw: &str) -> Option<String> {
    let mut s = raw.trim().to_ascii_lowercase();
    if s.is_empty() {
        return None;
    }

    if let Some(rest) = s
        .strip_prefix("https://")
        .or_else(|| s.strip_prefix("http://"))
        .or_else(|| s.strip_prefix("//"))
    {
        s = rest.to_string();
    }

    // Strip path, query, fragment, and port
    if let Some(host_only) = s.split(['/', '?', '#']).next() {
        s = host_only.to_string();
    }
    if let Some(host_no_port) = s.split(':').next() {
        s = host_no_port.to_string();
    }

    // Strip leading wildcard prefix and trailing dot
    while let Some(stripped) = s.strip_prefix("*.") {
        s = stripped.to_string();
    }
    s = s.trim_matches('.').to_string();

    if s.is_empty() || s.len() > 253 || !s.contains('.') || s.contains('*') {
        return None;
    }

    let valid_labels = s.split('.').all(|label| {
        !label.is_empty()
            && label.len() <= 63
            && !label.starts_with('-')
            && !label.ends_with('-')
            && label.bytes().all(|b| b.is_ascii_lowercase() || b.is_ascii_digit() || b == b'-')
    });

    if valid_labels {
        Some(s)
    } else {
        None
    }
}

fn host_matches(host: &str, domain: &str) -> bool {
    let h = host.to_ascii_lowercase();
    let d = domain.to_ascii_lowercase();
    h == d || h.ends_with(&format!(".{d}"))
}

fn is_protected_in(host: &str, protected: &[String]) -> bool {
    protected.iter().any(|d| host_matches(host, d))
}

fn resolve_rules_file_path() -> Option<PathBuf> {
    let mut candidates = Vec::new();
    if let Ok(p) = env::var("ADBLOCK_RULES_PATH") {
        if !p.trim().is_empty() {
            candidates.push(PathBuf::from(p.trim()));
        }
    }
    candidates.push(PathBuf::from("config/adblock-rules.json"));
    candidates.push(PathBuf::from("apps/rust-backend/config/adblock-rules.json"));

    candidates.into_iter().find(|p| p.exists())
}

fn build_rules_from_sources() -> AdblockRules {
    let mut source = "built-in".to_string();
    let mut version = DEFAULT_VERSION.to_string();

    let mut protected_set: BTreeSet<String> = DEFAULT_PROTECTED_DOMAINS
        .iter()
        .filter_map(|d| normalize_and_validate_hostname(d))
        .collect();

    let mut verified_raw: Vec<String> = Vec::new();
    let mut candidate_raw: Vec<String> = Vec::new();

    if let Some(path) = resolve_rules_file_path() {
        if let Ok(content) = fs::read_to_string(&path) {
            if let Ok(parsed) = serde_json::from_str::<RawRulesFile>(&content) {
                source = path.display().to_string();
                if let Some(v) = parsed.version.filter(|s| !s.trim().is_empty()) {
                    version = v;
                }
                for d in parsed.protected_video_domains {
                    if let Some(norm) = normalize_and_validate_hostname(&d) {
                        protected_set.insert(norm);
                    }
                }
                verified_raw = parsed.verified_domains;
                candidate_raw = parsed.candidate_domains;
            }
        }
    }

    if verified_raw.is_empty() {
        verified_raw = DEFAULT_AD_DOMAINS.iter().map(|s| (*s).to_string()).collect();
    }
    if candidate_raw.is_empty() {
        candidate_raw = DEFAULT_CANDIDATE_DOMAINS.iter().map(|s| (*s).to_string()).collect();
    }

    if let Ok(extra) = env::var("AD_BLOCK_DOMAINS") {
        for item in extra.split(',') {
            verified_raw.push(item.to_string());
        }
    }

    let protected_video_domains: Vec<String> = protected_set.into_iter().collect();

    let verified_set: BTreeSet<String> = verified_raw
        .into_iter()
        .filter_map(|d| normalize_and_validate_hostname(&d))
        .filter(|d| !is_protected_in(d, &protected_video_domains))
        .collect();

    let candidate_set: BTreeSet<String> = candidate_raw
        .into_iter()
        .filter_map(|d| normalize_and_validate_hostname(&d))
        .filter(|d| !verified_set.contains(d) && !is_protected_in(d, &protected_video_domains))
        .collect();

    let verified_domains: Vec<String> = verified_set.into_iter().collect();
    let candidate_domains: Vec<String> = candidate_set.into_iter().collect();

    AdblockRules {
        version,
        updated_at: Utc::now().to_rfc3339(),
        verified_count: verified_domains.len(),
        candidate_count: candidate_domains.len(),
        verified_domains,
        candidate_domains,
        protected_video_domains,
        referrer_policy: "no-referrer",
        source,
    }
}

fn cache_lock() -> &'static RwLock<AdblockRules> {
    RULES_CACHE.get_or_init(|| RwLock::new(build_rules_from_sources()))
}

pub fn get_adblock_rules() -> AdblockRules {
    cache_lock().read().expect("Adblock cache poisoned").clone()
}

pub fn refresh_adblock_rules() -> AdblockRules {
    let fresh = build_rules_from_sources();
    let mut guard = cache_lock().write().expect("Adblock cache poisoned");
    *guard = fresh.clone();
    tracing::info!(
        version = %guard.version,
        verified_count = guard.verified_count,
        candidate_count = guard.candidate_count,
        "Refreshed centralized adblock rules"
    );
    fresh
}

pub fn generate_hosts_block(rules: &AdblockRules) -> String {
    let mut lines = Vec::with_capacity(rules.verified_domains.len() + 6);
    lines.push("# BEGIN NEXIFY ADBLOCK".to_string());
    lines.push(format!(
        "# Version: {} | Updated: {}",
        rules.version, rules.updated_at
    ));
    for domain in &rules.verified_domains {
        lines.push(format!("0.0.0.0 {domain}"));
    }
    lines.push("# END NEXIFY ADBLOCK".to_string());
    lines.join("\n")
}

pub fn generate_ublock_filters(rules: &AdblockRules) -> String {
    let mut lines = Vec::with_capacity(rules.verified_domains.len() + 5);
    lines.push("! Title: Nexify Confirmed Adblock List".to_string());
    lines.push(format!("! Version: {}", rules.version));
    lines.push(format!("! Updated: {}", rules.updated_at));
    for domain in &rules.verified_domains {
        lines.push(format!("||{domain}^"));
    }
    lines.join("\n")
}

pub fn is_confirmed_ad_url(url: &str) -> bool {
    let Some(host) = normalize_and_validate_hostname(url) else {
        return false;
    };
    let rules = get_adblock_rules();
    if is_protected_in(&host, &rules.protected_video_domains) {
        return false;
    }
    let blocked = rules
        .verified_domains
        .iter()
        .any(|d| host_matches(&host, d));
    if blocked {
        tracing::warn!(host = %host, "Flagged confirmed advertisement domain");
    }
    blocked
}
