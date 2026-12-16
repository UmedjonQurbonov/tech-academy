/**
 * A noun as it stands after a number. English needs "one" and "other", Russian also "few" and
 * "many" (2 урока, 5 уроков). The names are those of Intl.PluralRules.
 */
export interface Forms {
  one: string;
  few?: string;
  many?: string;
  other: string;
}
