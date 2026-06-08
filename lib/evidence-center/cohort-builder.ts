export function mapBuilderFieldToDomain(field: string): string {
  const normalized = (field || "").trim().toLowerCase()

  if (["diagnosis", "condition", "comorbidity"].includes(normalized)) {
    return "condition_occurrence"
  }
  if (["drug", "medication", "treatment", "exposure"].includes(normalized)) {
    return "drug_exposure"
  }
  if (["procedure", "intervention"].includes(normalized)) {
    return "procedure_occurrence"
  }
  if (["lab", "laboratory", "measurement", "biomarker"].includes(normalized)) {
    return "measurement"
  }
  if (["visit", "encounter"].includes(normalized)) {
    return "visit_occurrence"
  }
  if (["demographics", "age", "sex", "gender"].includes(normalized)) {
    return "person"
  }

  return "condition_occurrence"
}
