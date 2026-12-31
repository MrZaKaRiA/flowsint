from typing import Optional, Self, Union

from pydantic import Field, field_validator, model_validator

from .flowsint_base import FlowsintType
from .registry import flowsint_type
from .username import Username


@flowsint_type
class SocialAccount(FlowsintType):
    """Represents a social media account (the 'home' of a username)."""

    id: Optional[str] = Field(
        None,
        description="Unique identifier for this social account (username@platform)",
        title="ID",
        json_schema_extra={"primary": True},
    )
    username: Optional[Username] = Field(
        None, description="Username associated with this account", title="Username"
    )

    @field_validator("username", mode="before")
    @classmethod
    def convert_username(cls, v: Union[str, Username]) -> Username:
        if not v:
            return Username(value="")
        """Convert string to Username object if needed."""
        if isinstance(v, str):
            return Username(value=v)
        return v

    display_name: Optional[str] = Field(
        None,
        description="Display name or full name on the profile",
        title="Display name",
    )
    profile_url: Optional[str] = Field(
        None, description="URL to the account profile page", title="Profile URL"
    )
    platform: Optional[str] = Field(
        None, description="Platform/Website URL from the profile", title="Platform"
    )

    @model_validator(mode="after")
    def compute_label_and_id(self) -> Self:
        # Compute unique ID from username and platform
        if self.username and self.platform:
            self.id = f"{self.username.value}@{self.platform}"
        elif self.username:
            self.id = self.username.value
        else:
            self.id = self.display_name or "unknown"

        # Only modify nodeLabel if it isn't set
        if not self.nodeLabel:
            self.nodeLabel = self.id

            # Use display name if available, otherwise username
            if self.display_name:
                if self.username:
                    self.nodeLabel = f"{self.display_name} (@{self.username.value})"
                else:
                    self.nodeLabel = self.display_name

        return self

    @classmethod
    def detect(cls, line: str) -> bool:
        """SocialAccount cannot be reliably detected from a single line of text."""
        return False
