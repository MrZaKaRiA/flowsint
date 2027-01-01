from typing import Optional, Self

from pydantic import Field, model_validator

from .flowsint_base import FlowsintType
from .registry import flowsint_type


@flowsint_type
class Message(FlowsintType):
    """Represents a message with content, metadata, and security analysis."""

    message_id: str = Field(
        ...,
        description="Unique message identifier",
        title="Message ID",
        json_schema_extra={"primary": True},
    )
    content: str = Field(..., description="Message content", title="Content")
    subject: Optional[str] = Field(
        None, description="Message subject (for emails)", title="Subject"
    )

    @model_validator(mode="after")
    def compute_label(self) -> Self:
        if self.subject:
            self.nodeLabel = self.subject
        else:
            # Truncate content to first 50 characters
            content_preview = (
                self.content[:50] + "..." if len(self.content) > 50 else self.content
            )
            self.nodeLabel = content_preview
        return self

    @classmethod
    def detect(cls, line: str) -> bool:
        """Message cannot be reliably detected from a single line of text."""
        return False
