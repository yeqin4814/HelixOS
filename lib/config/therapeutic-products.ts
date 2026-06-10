import { z } from "zod"

export const THERAPEUTIC_PRODUCT_CATALOG = {
  Oncology: ["Daratumumab", "Nivolumab"],
  Immunology: ["Dupilumab", "Upadacitinib"],
  Cardiometabolic: ["Baxtrostat", "Empagliflozin"],
  Virology: ["Bictegravir", "Lenacapavir"],
} as const

export const THERAPEUTIC_AREAS = Object.keys(THERAPEUTIC_PRODUCT_CATALOG) as Array<keyof typeof THERAPEUTIC_PRODUCT_CATALOG>

const ALL_PRODUCTS = [...new Set(Object.values(THERAPEUTIC_PRODUCT_CATALOG).flat())]

export const therapeuticAreaSchema = z.enum(THERAPEUTIC_AREAS as [string, ...string[]])
export const productSchema = z.enum(ALL_PRODUCTS as [string, ...string[]])

export function getProductsForTherapeuticArea(area: string): string[] | undefined {
  const products = THERAPEUTIC_PRODUCT_CATALOG[area as keyof typeof THERAPEUTIC_PRODUCT_CATALOG]
  return products ? [...products] : undefined
}

export function isValidTaProductPair(area: string, product: string): boolean {
  const products = getProductsForTherapeuticArea(area)
  return Boolean(products?.includes(product))
}
