-- Verify OHDSI Vocabulary Counts
SELECT 'CONCEPT' as table_name, count(*) FROM CONCEPT
UNION ALL
SELECT 'VOCABULARY' as table_name, count(*) FROM VOCABULARY
UNION ALL
SELECT 'CONCEPT_RELATIONSHIP' as table_name, count(*) FROM CONCEPT_RELATIONSHIP
UNION ALL
SELECT 'CONCEPT_ANCESTOR' as table_name, count(*) FROM CONCEPT_ANCESTOR
UNION ALL
SELECT 'DRUG_STRENGTH' as table_name, count(*) FROM DRUG_STRENGTH;

-- Check for specific known standard vocabularies
SELECT vocabulary_id, count(*) as count
FROM CONCEPT
WHERE vocabulary_id IN ('SNOMED', 'RxNorm', 'LOINC', 'CPT4', 'ICD10CM')
GROUP BY vocabulary_id;
