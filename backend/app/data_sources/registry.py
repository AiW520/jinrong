from app.data_sources.base import MarketDataProvider


class ProviderRegistry:
    """Registry that keeps business services independent from vendors."""

    def __init__(self) -> None:
        self._providers: dict[str, MarketDataProvider] = {}

    def register(self, provider: MarketDataProvider) -> None:
        self._providers[provider.name] = provider

    def get(self, name: str) -> MarketDataProvider | None:
        return self._providers.get(name)

    def names(self) -> list[str]:
        return sorted(self._providers)
