export interface MoleculeTemplate {
  smiles: string
  energy: number
  affinity: number
}

export const MOLECULE_TEMPLATES: Record<string, MoleculeTemplate> = {
  "Aspirin": { smiles: "CC(=O)OC1=CC=CC=C1C(=O)O", energy: -124.5, affinity: -6.2 },
  "Ibuprofen": { smiles: "CC(C)CC1=CC=C(C=C1)C(C)C(=O)O", energy: -152.1, affinity: -7.1 },
  "Paracetamol": { smiles: "CC(=O)NC1=CC=C(O)C=C1", energy: -118.8, affinity: -5.4 }
}
