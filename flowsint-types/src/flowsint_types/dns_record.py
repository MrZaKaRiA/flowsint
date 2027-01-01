from typing import Self

from pydantic import Field, model_validator

from .flowsint_base import FlowsintType
from .registry import flowsint_type


@flowsint_type
class DNSRecord(FlowsintType):
    """Represents a DNS record with type, value, and security information."""

    value: str = Field(
        ...,
        description="Record value",
        title="Record Value",
        json_schema_extra={"primary": True},
    )
    record_type: str = Field(
        ...,
        description="Type of DNS record (A, AAAA, CNAME, MX, etc.)",
        title="Record Type",
    )

    @model_validator(mode="after")
    def compute_label(self) -> Self:
        self.nodeLabel = self.value
        return self

    @classmethod
    def detect(cls, line: str) -> bool:
        """DNSRecord cannot be reliably detected from a single line of text."""
        return False
