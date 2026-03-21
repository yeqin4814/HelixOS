export class Domain {
  private readonly value: string

  private static readonly DISPLAY_MAP: Record<string, string> = {
    'rd': 'R&D',
    'commercial': 'Commercial',
    'medical': 'Medical',
    'rd_medical': 'R&D & Medical',
    'clinical': 'Clinical',
    'regulatory': 'Regulatory',
    'all': 'All Domains'
  }

  private static readonly NORMALIZATION_MAP: Record<string, string> = {
    'r&d': 'rd',
    'rnd': 'rd',
    'commercial': 'commercial',
    'medical': 'medical',
    'clinical': 'clinical',
    'regulatory': 'regulatory'
  }

  constructor(domain: string) {
    if (!domain) {
      throw new Error('Domain value cannot be empty')
    }

    const normalized = domain.toLowerCase().trim()
    this.value = Domain.NORMALIZATION_MAP[normalized] || normalized
  }

  public toString(): string {
    return this.value
  }

  public getDisplayName(): string {
    return Domain.DISPLAY_MAP[this.value] || this.value.toUpperCase()
  }

  public static fromDisplayName(displayName: string): Domain {
    return new Domain(displayName)
  }

  public equals(other: Domain): boolean {
    return this.value === other.toString()
  }
}
