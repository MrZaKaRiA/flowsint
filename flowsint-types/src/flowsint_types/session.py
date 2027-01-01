from typing import Optional, Self

from pydantic import Field, model_validator

from .flowsint_base import FlowsintType
from .registry import flowsint_type


@flowsint_type
class Session(FlowsintType):
    """Represents a user session with device and activity information."""

    session_id: str = Field(
        ...,
        description="Unique session identifier",
        title="Session ID",
        json_schema_extra={"primary": True},
    )
    user_id: Optional[str] = Field(None, description="User identifier", title="User ID")
    service: Optional[str] = Field(
        None, description="Service or platform", title="Service"
    )

    @model_validator(mode="after")
    def compute_label(self) -> Self:
        parts = []
        if self.user_id:
            parts.append(self.user_id)
        if self.service:
            parts.append(self.service)
        if not parts:
            parts.append(self.session_id)
        self.nodeLabel = " - ".join(parts)
        return self

    @classmethod
    def from_string(cls, line: str) -> Self:
        """Parse a session from a raw string."""
        return cls(session_id=line.strip())

    @classmethod
    def detect(cls, line: str) -> bool:
        """Session cannot be reliably detected from a single line of text."""
        return False
