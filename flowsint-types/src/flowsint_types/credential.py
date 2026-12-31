from typing import Optional, Self

from pydantic import Field, model_validator

from .flowsint_base import FlowsintType
from .registry import flowsint_type


@flowsint_type
class Credential(FlowsintType):
    """Represents user credentials with compromise and usage information."""

    username: str = Field(
        ...,
        description="Username or identifier",
        title="Username",
        json_schema_extra={"primary": True},
    )
    service: Optional[str] = Field(
        None,
        description="Service or platform where credential is used",
        title="Service",
    )

    @model_validator(mode="after")
    def compute_label(self) -> Self:
        if self.service:
            self.nodeLabel = f"{self.username}@{self.service}"
        else:
            self.nodeLabel = self.username
        return self

    @classmethod
    def from_string(cls, line: str) -> Self:
        """Parse a credential from a raw string."""
        return cls(username=line.strip())

    @classmethod
    def detect(cls, line: str) -> bool:
        """Credential cannot be reliably detected from a single line of text."""
        return False
