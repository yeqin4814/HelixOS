/**
 * Server action to populate test data for research notebook testing
 * Run once to seed the database with demo notebooks and content
 */
"use server"

import { 
  createNativeNotebook, 
  createNativeNote
} from "@/lib/actions/research/native-notebook-actions"

export async function populateTestNotebookData() {
  try {
    // Create first test notebook
    const nb1 = await createNativeNotebook(
      "CRISPR Gene Therapy",
      "Research on off-target effects and clinical applications of CRISPR-Cas9 in somatic gene therapy"
    )
    
    if (!nb1.success) throw new Error(nb1.error)
    const notebookId1 = nb1.data?.id
    
    if (!notebookId1) throw new Error("Failed to create notebook")
    
    // Add sample notes to first notebook
    await createNativeNote(notebookId1, {
      title: "CRISPR Literature Review",
      content: `# CRISPR Literature Review

## Key Papers Identified
- Lin et al. (2023) on off-target mitigation
- Zhang et al. (2022) on delivery mechanisms
- Park et al. (2023) on clinical trials

## Research Gaps
- Long-term immunogenicity data
- Multiplex editing safety
- In vivo validation in large animals`,
      sourceType: "manual"
    })
    
    // Create second test notebook
    const nb2 = await createNativeNotebook(
      "Biomarker Discovery Pipeline",
      "ML approaches for identifying novel prognostic biomarkers in oncology"
    )
    
    if (!nb2.success) throw new Error(nb2.error)
    const notebookId2 = nb2.data?.id
    
    if (!notebookId2) throw new Error("Failed to create second notebook")
    
    // Add sample notes to second notebook
    await createNativeNote(notebookId2, {
      title: "Biomarker Discovery Workflow",
      content: `# Biomarker Discovery Workflow

## Phase 1: Data Integration
- Multi-omics harmonization
- Phenotype standardization
- Cohort definition

## Phase 2: Feature Engineering
- Feature selection algorithms
- Dimensionality reduction
- Cross-validation strategies

## Phase 3: Clinical Validation
- Independent test cohorts
- ROC/AUC analysis
- Cost-effectiveness assessment`,
      sourceType: "manual"
    })
    
    return {
      success: true,
      message: "Test data populated successfully",
      notebooks: [
        { id: notebookId1, name: "CRISPR Gene Therapy" },
        { id: notebookId2, name: "Biomarker Discovery Pipeline" }
      ]
    }
  } catch (error: any) {
    console.error("[TEST_DATA] Population failed:", error)
    return {
      success: false,
      error: error.message
    }
  }
}
