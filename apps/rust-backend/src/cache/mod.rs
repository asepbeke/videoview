use std::collections::HashMap;
use std::sync::Arc;
use std::time::{Duration, Instant};

use tokio::sync::RwLock;

#[derive(Clone)]
struct CacheEntry<T> {
    value: T,
    expires_at: Instant,
    data_version: i64,
}

#[derive(Clone)]
pub struct TtlCache<T> {
    inner: Arc<RwLock<HashMap<String, CacheEntry<T>>>>,
    max_entries: usize,
}

impl<T: Clone> TtlCache<T> {
    pub fn new(max_entries: usize) -> Self {
        Self {
            inner: Arc::new(RwLock::new(HashMap::with_capacity(max_entries.min(256)))),
            max_entries,
        }
    }

    pub async fn get(&self, key: &str, current_data_version: i64) -> Option<T> {
        let now = Instant::now();
        {
            let guard = self.inner.read().await;
            if let Some(entry) = guard.get(key) {
                if now <= entry.expires_at && entry.data_version == current_data_version {
                    return Some(entry.value.clone());
                }
            } else {
                return None;
            }
        }

        let mut guard = self.inner.write().await;
        if let Some(entry) = guard.get(key) {
            if now > entry.expires_at || entry.data_version != current_data_version {
                guard.remove(key);
            }
        }
        None
    }

    pub async fn set(&self, key: String, value: T, ttl: Duration, data_version: i64) {
        let mut guard = self.inner.write().await;
        if guard.len() >= self.max_entries && !guard.contains_key(&key) {
            if let Some(first_key) = guard.keys().next().cloned() {
                guard.remove(&first_key);
            }
        }
        guard.insert(
            key,
            CacheEntry {
                value,
                expires_at: Instant::now() + ttl,
                data_version,
            },
        );
    }
}
