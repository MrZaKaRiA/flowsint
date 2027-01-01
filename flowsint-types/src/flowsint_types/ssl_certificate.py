from typing import Self

from pydantic import Field, model_validator

from .flowsint_base import FlowsintType
from .registry import flowsint_type


@flowsint_type
class SSLCertificate(FlowsintType):
    """Represents an SSL/TLS certificate with validation and security details."""

    subject: str = Field(
        ...,
        description="Certificate subject (domain name)",
        title="Subject",
        json_schema_extra={"primary": True},
    )

    @model_validator(mode="after")
    def compute_label(self) -> Self:
        self.nodeLabel = self.subject
        return self

    @classmethod
    def from_string(cls, line: str) -> Self:
        """Parse an SSL certificate from a raw string."""
        return cls(subject=line.strip())

    @classmethod
    def detect(cls, line: str) -> bool:
        """SSLCertificate cannot be reliably detected from a single line of text."""
        return False
