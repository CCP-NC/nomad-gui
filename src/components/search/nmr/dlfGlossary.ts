/*
 * Copyright The NOMAD Authors.
 *
 * This file is part of NOMAD. See https://nomad-lab.eu for further info.
 *
 * Licensed under the Apache License, Version 2.0 (the "License");
 * you may not use this file except in compliance with the License.
 * You may obtain a copy of the License at
 *
 *     http://www.apache.org/licenses/LICENSE-2.0
 *
 * Unless required by applicable law or agreed to in writing, software
 * distributed under the License is distributed on an "AS IS" BASIS,
 * WITHOUT WARRANTIES OR CONDITIONS OF ANY KIND, either express or implied.
 * See the License for the specific language governing permissions and
 * limitations under the License.
 */

export type TagDescription = {
  label: string
  description: string
}

const CHEMICAL_GROUP_DESCRIPTIONS: Record<string, string> = {
  alkane: 'Saturated aliphatic hydrocarbon chain (sp³ C–C / C–H)',
  alkene: 'Unsaturated hydrocarbon with C=C double bond',
  alkyne: 'Unsaturated hydrocarbon with C≡C triple bond',
  allene: 'Cumulated diene (C=C=C)',
  aliphatic: 'Non-aromatic open-chain hydrocarbon environment',
  cycloalkane: 'Saturated non-aromatic carbon ring',
  cyclopropyl: '3-membered saturated carbon ring',
  cyclobutyl: '4-membered saturated carbon ring',
  benzene: '6-membered aromatic benzene ring',
  benzyl: 'Methylene/benzylic group attached to a benzene ring',
  phenol: 'Hydroxyl-substituted aromatic ring',
  biphenyl: 'Two directly linked aromatic rings',
  aromatic: 'Aromatic ring environment',
  alcohol: 'Hydroxyl functional group (–OH on sp³ carbon)',
  ketone: 'Internal carbonyl group (R–C(=O)–R′)',
  aldehyde: 'Terminal carbonyl group (–CH=O)',
  ester: 'Carboxylic ester group (–C(=O)–O–R)',
  carboxylic: 'Carboxylic acid group (–COOH)',
  carboxylate: 'Deprotonated carboxylate anion (–COO⁻)',
  carbonate: 'Carbonate anion (CO₃²⁻)',
  carbonate_ester: 'Organic carbonate ester (–O–C(=O)–O–)',
  ether: 'Ether linkage (R–O–R′)',
  acetal: 'Acetal group (–O–CH(R)–O–)',
  hemiacetal: 'Hemiacetal group (HO–CH(R)–O–)',
  ketal: 'Ketal group (–O–C(R₂)–O–)',
  hemiketal: 'Hemiketal group (HO–C(R₂)–O–)',
  oxirane: '3-membered cyclic ether (epoxide)',
  peroxide: 'Peroxide linkage (–O–O–)',
  enol: 'Hydroxyl attached to a C=C double bond',
  lactone: 'Cyclic ester ring',
  lactam: 'Cyclic amide ring',
  amide: 'Amide group (–C(=O)–N<)',
  formamide: 'Formamide group (H–C(=O)–N<)',
  amine: 'Amine nitrogen (–NH₂, –NH–, or –N<)',
  aniline: 'Amino group attached to an aromatic ring',
  ammonium: 'Protonated alkyl/organic ammonium nitrogen (–NH₃⁺ / >NH₂⁺)',
  ammonium_cation: 'Ammonium ion (NH₄⁺)',
  urea: 'Urea group (>N–C(=O)–N<)',
  carbamate: 'Carbamate / urethane group (–O–C(=O)–N<)',
  imide: 'Imide group (–C(=O)–N–C(=O)–)',
  imine: 'Imine group (>C=N–)',
  ketimine: 'Ketimine group (>C=N–R)',
  aldimine: 'Aldimine group (–CH=N–R)',
  amidine: 'Amidine group (–C(=N)–N<)',
  guanidine: 'Guanidine group (N–C(=N)–N)',
  guanidinium: 'Protonated guanidinium cation ([C(NH₂)₃]⁺)',
  nitrile: 'Nitrile / cyano group (–C≡N)',
  nitro: 'Nitro group (–NO₂)',
  nitrate: 'Organic nitrate ester (–O–NO₂)',
  nitrate_anion: 'Nitrate anion (NO₃⁻)',
  azide: 'Azide group (–N=N⁺=N⁻)',
  azo: 'Azo group (–N=N–)',
  hydrazine: 'Hydrazine linkage (>N–N<)',
  pyridine: '6-membered aromatic ring with one nitrogen',
  pyridinium: 'N-protonated pyridine aromatic cation',
  pyrimidine: '6-membered aromatic ring with two meta nitrogens',
  pyrazine: '6-membered aromatic ring with two para nitrogens',
  pyridazine: '6-membered aromatic ring with two ortho nitrogens',
  imidazole: '5-membered aromatic ring with two non-adjacent nitrogens',
  imidazolium: 'Protonated imidazole aromatic cation',
  pyrrole: '5-membered aromatic ring with one NH nitrogen',
  furan: '5-membered aromatic ring with one oxygen',
  thiophene: '5-membered aromatic ring with one sulfur',
  oxazole: '5-membered aromatic ring with O and N',
  thiazole: '5-membered aromatic ring with S and N',
  triazole: '5-membered aromatic ring with three nitrogens',
  tetrazole: '5-membered aromatic ring with four nitrogens',
  indole: 'Fused benzene–pyrrole bicyclic aromatic ring',
  benzimidazole: 'Fused benzene–imidazole bicyclic aromatic ring',
  naphthalene: 'Two fused 6-membered aromatic rings',
  anthracene: 'Three linearly fused 6-membered aromatic rings',
  phenanthrene: 'Three angularly fused 6-membered aromatic rings',
  pyrene: 'Four fused 6-membered aromatic rings',
  quinoline: 'Fused benzene–pyridine bicyclic aromatic ring',
  isoquinoline: 'Fused benzene–pyridine isomer (N at position 2)',
  carbazole: 'Tricyclic aromatic ring with central pyrrole',
  thiol: 'Thiol / mercaptan group (–SH)',
  sulphide: 'Thioether / sulfide linkage (–S–)',
  disulphide: 'Disulfide bridge (–S–S–)',
  sulphoxide: 'Sulfoxide group (>S=O)',
  sulphone: 'Sulfone group (>S(=O)₂)',
  sulphonamide: 'Sulfonamide group (–SO₂–N<)',
  sulfonate: 'Sulfonate group (–SO₃⁻)',
  sulphate: 'Sulfate group (–O–SO₃)',
  phosphate: 'Phosphate group (–PO₄)',
  phosphonate: 'Phosphonate group (–PO₃)',
  phosphine: 'Phosphine group (–PR₂)',
  water: 'Water molecule (H₂O)',
  hydroxide: 'Hydroxide anion (OH⁻)',
  silica: 'Silica / silicate Si–O network',
  silanol: 'Silanol group (Si–OH)',
  siloxane: 'Siloxane bridge (Si–O–Si)',
  silane: 'Silicon hydride (Si–H)',
  cation: 'Isolated / ionic cation',
  anion: 'Isolated / ionic anion',
  atom: 'Isolated neutral atom',
  noble_gas: 'Noble gas atom',
  monohaloalkane: 'Singly halogenated alkane (C–X)',
  dihaloalkane: 'Doubly halogenated alkane (CX₂)',
  trihaloalkane: 'Triply halogenated alkane (CX₃)',
  tetrahaloalkane: 'Perhalogenated methane carbon (CX₄)',
  formate_anion: 'Formate anion (HCOO⁻)',
  metal: 'Metal / metallic site',
  amino_acid: 'Amino acid backbone / zwitterion environment',
}

const ROLE_TOKEN_DESCRIPTIONS: Record<string, string> = {
  p: 'primary (1 heavy-atom neighbour, e.g. –CH₃ / –NH₂)',
  s: 'secondary (2 heavy-atom neighbours, e.g. –CH₂– / –NH–)',
  t: 'tertiary (3 heavy-atom neighbours, e.g. >CH– / >N–)',
  q: 'quaternary (4 heavy-atom neighbours, e.g. >C<)',
  E: 'end / single-bonded site (e.g. –OH / –O– oxygen, or terminal/chain sp² atom)',
  L: 'link / double-bonded site (e.g. =O carbonyl oxygen, or linked sp² atom)',
  A: 'α-position atom',
  B: 'β-position atom',
  '+': 'positively charged / protonated site',
  '-': 'negatively charged / deprotonated site',
}

const OXYGEN_ROLE_DESCRIPTIONS: Record<string, string> = {
  E: 'single-bonded / hydroxyl / ester oxygen (–OH / –O–)',
  L: 'double-bonded / carbonyl oxygen (=O)',
}

const ELEMENT_NAMES: Record<string, string> = {
  H: 'Hydrogen',
  C: 'Carbon',
  N: 'Nitrogen',
  O: 'Oxygen',
  S: 'Sulfur',
  P: 'Phosphorus',
  B: 'Boron',
  F: 'Fluorine',
  Cl: 'Chlorine',
  Br: 'Bromine',
  I: 'Iodine',
  Si: 'Silicon',
  Al: 'Aluminium',
  Na: 'Sodium',
  K: 'Potassium',
  Li: 'Lithium',
  Ca: 'Calcium',
  Mg: 'Magnesium',
}

function prettifyGroupName(group: string): string {
  return group.replace(/_/g, ' ')
}

export function describeChemicalGroup(group: string): TagDescription {
  const clean = group.trim()
  const pretty = prettifyGroupName(clean)
  const known = CHEMICAL_GROUP_DESCRIPTIONS[clean]
  if (known) {
    return {label: clean, description: `${pretty}: ${known}`}
  }
  return {
    label: clean,
    description: `Chemical group "${pretty}"`,
  }
}

export function describeAtomType(tag: string): TagDescription {
  const clean = tag.trim()
  if (clean === 'aromatic') {
    return {
      label: clean,
      description: 'Atom belonging to (or directly bonded H on) an aromatic ring system',
    }
  }

  const underscoreIdx = clean.indexOf('_')
  if (underscoreIdx <= 0) {
    return describeChemicalGroup(clean)
  }

  const prefix = clean.slice(0, underscoreIdx)
  const group = clean.slice(underscoreIdx + 1)
  const groupPretty = prettifyGroupName(group)
  const groupInfo = CHEMICAL_GROUP_DESCRIPTIONS[group]

  // Hydrogen bound to a specific heavy atom (e.g. HC_benzene, HN_amide, HO_alcohol)
  if (prefix.startsWith('H') && prefix.length >= 2) {
    const partner = prefix.slice(1)
    const partnerName = ELEMENT_NAMES[partner] || partner
    const base = `Hydrogen bonded to ${partnerName.toLowerCase()} in ${groupPretty}`
    return {
      label: clean,
      description: groupInfo ? `${base} (${groupInfo})` : base,
    }
  }

  // Extract 2-char or 1-char element symbol + role token
  let elem = prefix[0]
  let token = prefix.slice(1)
  if (prefix.length >= 2 && ELEMENT_NAMES[prefix.slice(0, 2)]) {
    elem = prefix.slice(0, 2)
    token = prefix.slice(2)
  }

  const elemName = ELEMENT_NAMES[elem] || elem
  const roleDesc = token
    ? (elem === 'O' ? OXYGEN_ROLE_DESCRIPTIONS[token] : undefined) ||
      ROLE_TOKEN_DESCRIPTIONS[token]
    : undefined

  const base = roleDesc
    ? `${elemName} — ${roleDesc} in ${groupPretty}`
    : token
      ? `${elemName} (role "${token}") in ${groupPretty}`
      : `${elemName} in ${groupPretty}`

  return {
    label: clean,
    description: groupInfo ? `${base} (${groupInfo})` : base,
  }
}
