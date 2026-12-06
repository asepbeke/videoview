use crate::models::{PlaybackInfo, PlaybackType, VideoRecord, VideoRow};

pub fn extract_page_number(source_page: Option<&str>) -> i64 {
    let Some(sp) = source_page else {
        return 0;
    };
    let lower = sp.to_ascii_lowercase();
    if let Some(pos) = lower.find("/page-") {
        let rest = &lower[pos + 6..];
        let digits: String = rest.chars().take_while(|c| c.is_ascii_digit()).collect();
        if let Ok(num) = digits.parse::<i64>() {
            return num;
        }
    }
    0
}

pub fn classify_playback_url(url: &str, provider: &str) -> PlaybackInfo {
    let clean_url = url.trim();
    let lower_url = clean_url.to_ascii_lowercase();
    let lower_provider = provider.to_ascii_lowercase();

    // 1. Direct video files
    if lower_url.ends_with(".mp4") || lower_url.contains(".mp4?") {
        return PlaybackInfo {
            playback_type: PlaybackType::Direct,
            stream_url: clean_url.to_string(),
            original_url: clean_url.to_string(),
            provider: provider.to_string(),
            is_embeddable: true,
            requires_external_open: false,
            notes: Some("Direct MP4 stream playable in native video player".to_string()),
        };
    }

    // 2. HLS stream (.m3u8)
    if lower_url.ends_with(".m3u8") || lower_url.contains(".m3u8?") {
        return PlaybackInfo {
            playback_type: PlaybackType::Hls,
            stream_url: clean_url.to_string(),
            original_url: clean_url.to_string(),
            provider: provider.to_string(),
            is_embeddable: true,
            requires_external_open: false,
            notes: Some("HTTP Live Streaming (HLS) protocol".to_string()),
        };
    }

    // 3. Vidara network (vidara.to, vidara.so, vidaraa.cc)
    if lower_provider.contains("vidara.to")
        || lower_provider.contains("vidara.so")
        || lower_provider.contains("vidaraa.cc")
    {
        let embed_url = clean_url.replace("/v/", "/e/");
        return PlaybackInfo {
            playback_type: PlaybackType::Embed,
            stream_url: embed_url,
            original_url: clean_url.to_string(),
            provider: provider.to_string(),
            is_embeddable: true,
            requires_external_open: false,
            notes: Some("Vidara player responsive iframe".to_string()),
        };
    }

    // 4. Playmogo / DoodStream embed
    if lower_provider.contains("playmogo.com") {
        return PlaybackInfo {
            playback_type: PlaybackType::Embed,
            stream_url: clean_url.to_string(),
            original_url: clean_url.to_string(),
            provider: provider.to_string(),
            is_embeddable: true,
            requires_external_open: false,
            notes: Some("Playmogo/DoodStream iframe player".to_string()),
        };
    }

    // 5. Default fallback to external or unsupported
    if clean_url.starts_with("http") {
        return PlaybackInfo {
            playback_type: PlaybackType::External,
            stream_url: clean_url.to_string(),
            original_url: clean_url.to_string(),
            provider: provider.to_string(),
            is_embeddable: false,
            requires_external_open: true,
            notes: Some("Web page format; open directly on host provider".to_string()),
        };
    }

    PlaybackInfo {
        playback_type: PlaybackType::Unsupported,
        stream_url: clean_url.to_string(),
        original_url: clean_url.to_string(),
        provider: provider.to_string(),
        is_embeddable: false,
        requires_external_open: true,
        notes: Some("Unrecognized URL scheme".to_string()),
    }
}

pub fn sanitize_row(row: VideoRow) -> VideoRecord {
    let mut title = row
        .post_title
        .as_deref()
        .unwrap_or("")
        .trim()
        .to_string();

    if title.is_empty() || title.eq_ignore_ascii_case("null") {
        title = row
            .link_name
            .as_deref()
            .unwrap_or("")
            .trim()
            .to_string();
    }
    if title.is_empty() || title.eq_ignore_ascii_case("null") {
        title = format!("Video #{}", row.id);
    }

    let video_url = row.video_url.clone().unwrap_or_default();
    let provider = row
        .provider
        .clone()
        .filter(|s| !s.is_empty())
        .unwrap_or_else(|| "unknown".to_string());

    let playback = classify_playback_url(&video_url, &provider);
    let page_number = row
        .page_num
        .unwrap_or_else(|| extract_page_number(row.source_page.as_deref()));

    VideoRecord {
        id: row.id,
        post_id: row.post_id.unwrap_or_default(),
        title,
        raw_title: row.post_title,
        thumbnail_url: row.image_url.unwrap_or_default(),
        video_url,
        provider,
        link_name: row.link_name,
        username: row
            .username
            .filter(|s| !s.is_empty())
            .unwrap_or_else(|| "Anonymous".to_string()),
        source_page: row.source_page,
        page_number: Some(page_number),
        created_at: row.created_at.unwrap_or_default(),
        favorited_at: row.favorited_at,
        playback: Some(playback),
    }
}
