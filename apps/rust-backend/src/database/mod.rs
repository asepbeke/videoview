pub mod connection;
pub mod migrations;

pub use connection::{
    create_pool, detect_capabilities, get_data_version, DatabaseCapabilities,
};
pub use migrations::apply_safe_migrations;
