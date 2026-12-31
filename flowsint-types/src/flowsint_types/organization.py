from typing import Any, Self

from pydantic import Field, model_validator

from .flowsint_base import FlowsintType
from .registry import flowsint_type


@flowsint_type
class Organization(FlowsintType):
    """Represents an organization with detailed business and administrative information."""

    name: Any = Field(
        ...,
        description="Organization name",
        title="Organization Name",
        json_schema_extra={"primary": True},
    )

    @model_validator(mode="before")
    @classmethod
    def convert_string_to_dict(cls, data: Any) -> Any:
        """Allow creating Organization from a string directly."""
        if isinstance(data, str):
            return {"name": data}
        return data

    @model_validator(mode="after")
    def compute_label(self) -> Self:
        self.nodeLabel = str(self.name)
        return self

    @classmethod
    def from_string(cls, line: str) -> Self:
        """Parse an organization from a raw string."""
        return cls(name=line.strip())

    @classmethod
    def detect(cls, line: str) -> bool:
        """Organization cannot be reliably detected from a single line of text."""
        return False
