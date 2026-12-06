use laravel::errors::Status;

#[derive(Debug, thiserror::Error, Status)]
#[error("No tenant is selected for this request.")]
#[status(403)]
pub struct TenantUnavailable;

#[derive(Debug, thiserror::Error, Status)]
#[error("{message}")]
#[status(409)]
pub struct ResourceConflict {
    pub message: String,
}

impl ResourceConflict {
    pub fn new(message: impl Into<String>) -> Self {
        Self {
            message: message.into(),
        }
    }
}
