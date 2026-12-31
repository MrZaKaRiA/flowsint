from typing import Optional, Self

from pydantic import Field, HttpUrl, model_validator

from .flowsint_base import FlowsintType
from .registry import flowsint_type


@flowsint_type
class Gravatar(FlowsintType):
    """Represents a Gravatar profile with image and user information."""

    src: HttpUrl = Field(..., description="Gravatar image URL", title="Image URL")
    hash: str = Field(
        ...,
        description="Gravatar hash",
        title="Hash",
        json_schema_extra={"primary": True},
    )
    display_name: Optional[str] = Field(
        None, description="Display name from Gravatar profile", title="Display Name"
    )

    @model_validator(mode="after")
    def compute_label(self) -> Self:
        # Use display name if available, otherwise hash
        if self.display_name:
            self.nodeLabel = f"{self.display_name}"
        else:
            self.nodeLabel = f"{self.hash}"
        return self

    @classmethod
    def detect(cls, line: str) -> bool:
        """Gravatar cannot be reliably detected from a single line of text."""
        return False
