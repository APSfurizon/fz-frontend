import { WebComboboxConfig } from "@/components/form/custom/webCombobox";
import { filterSearchResult, SearchType } from "@/lib/components/autoInput";
import { CountrySearchResult, getAutoInputCountries } from "./geo";

export class CountriesWebCombobox extends WebComboboxConfig<CountrySearchResult, string[]> {
  public itemToValue(option: CountrySearchResult): string {
    return option.code!;
  }
  public searchFn(): (query: string, signal: AbortSignal, locale: string) => Promise<CountrySearchResult[]> {
    return (query: string, _signal: AbortSignal, locale: string) =>
      getAutoInputCountries().then((result) => filterSearchResult(query, SearchType.RANKED, result, locale));
  }
  public inquiringFn(): (values: string[], signal: AbortSignal) => Promise<CountrySearchResult[]> {
    return (values: string[]) =>
      getAutoInputCountries().then((result) => values.map((v) => result.find((r) => r.code === v)).filter((u) => !!u));
  }
  public optionsRenderer(option: CountrySearchResult, locale: string): React.ReactNode {
    return (
      <p>
        <span className={"fi fis fi-" + option?.code?.toLowerCase() + " rounded-xs"}></span>
        &nbsp;
        {option?.getDescription(locale)}
      </p>
    );
  }
  public selectionsRenderer(selection: CountrySearchResult, locale: string): React.ReactNode {
    return (
      <p>
        <span className={"fi fis fi-" + selection?.code?.toLowerCase() + " rounded-xs"}></span>
        &nbsp;
        {selection?.getDescription(locale)}
      </p>
    );
  }
}

export class PhonePrefixWebCombobox extends CountriesWebCombobox {
  public searchFn(): (query: string, signal: AbortSignal, locale: string) => Promise<CountrySearchResult[]> {
    return (query: string, _signal: AbortSignal, locale: string) =>
      getAutoInputCountries(true).then((result) => filterSearchResult(query, SearchType.RANKED, result, locale));
  }

  public inquiringFn(): (values: string[], signal: AbortSignal) => Promise<CountrySearchResult[]> {
    return (values: string[]) =>
      getAutoInputCountries(true).then((result) => values.map((v) => result.find((r) => r.phonePrefix === v)).filter((u) => !!u));
  }

  public itemToValue(option: CountrySearchResult): string {
    return option.phonePrefix!;
  }
}
