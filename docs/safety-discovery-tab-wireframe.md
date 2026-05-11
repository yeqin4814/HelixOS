# Safety Discovery Tab Wireframe

This is a low-fidelity wireframe for the current Safety Discovery direction.

It replaces the older queue-first concept with a launchpad-first workspace that expands into an investigation surface only after the user starts or resumes work.

---

## Desktop Wireframe: Default Launchpad

```text
+------------------------------------------------------------------------------------------------------+
| DISCOVERY                                                                                   PV Admin |
+------------------------------------------------------------------------------------------------------+
| Workflows                                                                                            |
| [Discovery      8 active drugs] [Review      12 candidates] [Report      4 dossier-ready]          |
|                                                                                                      |
| Tools                                                                                                |
| [Find papers] [Chat with papers] [Extract data]                                                     |
|                                                                                                      |
| What are you researching?                                                                            |
| [ Research agent ] [ General ] [Attach] [Extended thinking]                       [ Submit ]         |
| spironolactone adverse events                                                                        |
|                                                                                                      |
| Jump back in                                                                                         |
| [ Reopen active discovery workspace ] [ Resume recent review ] [ Resume latest report ]            |
|                                                                                                      |
| Suggested based on your work                                                                         |
| [ Scan emerging safety signals ] [ Compare recent label changes ] [ Validate literature support ]   |
+------------------------------------------------------------------------------------------------------+
```

---

## Desktop Wireframe: Interpreted Query State

```text
+------------------------------------------------------------------------------------------------------+
| DISCOVERY                                                                                   PV Admin |
+------------------------------------------------------------------------------------+----------------+
| Query: spironolactone adverse events                                                | Context panel  |
|                                                                                     |----------------|
| Interpreted as: Safety signal scan with literature support                         | Mode: intent   |
| Sources in scope: FAERS, PubMed, internal watchlist                                | Reasoning step |
| Lead product: Spironolactone                                                        | Interpreting   |
|                                                                                     | signal intent  |
| Recommended next move                                                               |                |
| [ Pull literature support ]                                                         | Source scope   |
|                                                                                     | FAERS active   |
| Secondary moves                                                                     | PubMed active  |
| [ Inspect FAERS cluster ] [ Keep monitoring this product ]                          | Internal cases |
|                                                                                     | planned        |
| Recents collapse into a slim strip                                                  |                |
|-------------------------------------------------------------------------------------| Recommended    |
| The dense queue is still hidden until evidence has been gathered.                   | move           |
|                                                                                     | Pull literature|
|                                                                                     | support        |
+------------------------------------------------------------------------------------+----------------+
```

---

## Desktop Wireframe: Active Investigation State

```text
+------------------------------------------------------------------------------------------------------+
| DISCOVERY                                                                                   PV Admin |
+------------------------------------------------------------------------------------+----------------+
| Case: Spironolactone adverse events                                                 | Context panel  |
|-------------------------------------------------------------------------------------|----------------|
| Current synthesis                                                                   | Mode: case     |
| Hyperkalemia, endocrine effects, and renal risk are the leading recurring signals.  |                |
|                                                                                     | Reasoning step |
| Sources considered                                                                  | Reading FAERS  |
| [ FAERS cluster ] [ PubMed reviews ] [ Internal case history ]                      | and literature |
|                                                                                     |                |
| Follow-up actions                                                                    | Source scope   |
| [ Open review zone ] [ Inspect supporting sources ] [ Draft reviewer rationale ]    | 3 active, 1    |
|                                                                                     | planned        |
| Active evidence summary                                                             |                |
| - 5 literature sources                                                              | Recommended    |
| - 2 internal cases                                                                  | move           |
| - FAERS cluster severity increasing                                                 | Open review    |
|                                                                                     | zone           |
| Light trace                                                                         |                |
| Interpreted intent -> Queried FAERS -> Read literature -> Synthesized candidate     | Constraints    |
|                                                                                     | None blocking  |
+------------------------------------------------------------------------------------+----------------+
```

---

## Desktop Layout Notes

- The default Discovery state is a launchpad with one composer and resumable recents.
- The center column becomes operational only after the user starts or resumes an investigation.
- The right panel is a workflow-context panel, not a permanent evidence drawer.
- Follow-up actions are state-derived and executable.
- Monitoring and evidence operations remain accessible, but they no longer dominate the initial view.

---

## Empty Watchlist State

```text
+------------------------------------------------------------------------------------------------------+
| DISCOVERY                                                                                           |
+------------------------------------------------------------------------------------------------------+
| Workflows                                                                                            |
| [Discovery] [Review] [Report]                                                                       |
|                                                                                                      |
| What are you researching?                                                                            |
| [ Research agent ] [ General ] [Attach] [Extended thinking]                       [ Submit ]         |
|                                                                                                      |
| No products are under surveillance yet.                                                              |
| Start a watchlist to enable continuous scanning across FAERS and literature sources.                 |
|                                                                                                      |
| [ Add first drug ]                                                                                   |
|                                                                                                      |
| Jump back in                                                                                         |
| No active cases yet. Recents will appear here after the first investigation.                         |
+------------------------------------------------------------------------------------------------------+
```

---

## Active Watchlist, No Signals Yet

```text
+------------------------------------------------------------------------------------------------------+
| DISCOVERY                                                                                           |
+------------------------------------------------------------------------------------+----------------+
| What are you researching?                                                         | Context panel  |
|                                                                                     |----------------|
| Monitoring 3 active products                                                        | Mode: intent   |
| FAERS + PubMed · Weekly scan · No detections yet                                    |                |
|                                                                                     | Reasoning step |
| Recommended next move                                                               | Awaiting first |
| [ Scan now ]                                                                        | evidence pull  |
|                                                                                     |                |
| Secondary moves                                                                     | Source scope   |
| [ Add drug ] [ Edit cadence ]                                                       | FAERS active   |
|                                                                                     | PubMed active  |
| No weighted candidates detected yet.                                                |                |
| Run the first scan to populate the evidence queue.                                  | Recommended    |
|                                                                                     | move           |
|                                                                                     | Scan now       |
+------------------------------------------------------------------------------------+----------------+
```

---

## Signals Available State

```text
+------------------------------------------------------------------------------------------------------+
| DISCOVERY                                                                                   PV Admin |
+------------------------------------------------------------------------------------+----------------+
| Query + synthesis stay primary                                                       | Context panel  |
|-------------------------------------------------------------------------------------|----------------|
| 8 active products · Last scan 2h ago · 6 new candidates · 2 high confidence         | Mode: case     |
|                                                                                     |                |
| Current investigation summary                                                        | Reasoning step |
| Semaglutide / Pancreatitis is the leading signal candidate.                         | Synthesizing   |
|                                                                                     | candidate risk |
| Follow-up actions                                                                    |                |
| [ Open review zone ] [ Inspect supporting sources ] [ Keep monitoring ]             | Source scope   |
|                                                                                     | FAERS active   |
| Candidate queue                                                                      | PubMed active  |
| Semaglutide / Pancreatitis                                                           | Internal cases |
| Panitumumab / ILD                                                                    | complete       |
| Tirzepatide / Vision disorder                                                        |                |
| Upadacitinib / MAE                                                                   | Recommended    |
|                                                                                     | move           |
| The queue supports the active case, but does not replace the synthesis block.       | Open review    |
|                                                                                     | zone           |
+------------------------------------------------------------------------------------+----------------+
```

---

## Mobile Wireframe

```text
+--------------------------------------------------+
| Workflows                                        |
| [Discovery] [Review] [Report]                    |
+--------------------------------------------------+
| What are you researching?                        |
| [Research agent] [General] [Submit]              |
+--------------------------------------------------+
| Jump back in                                     |
| [Resume active discovery workspace]              |
+--------------------------------------------------+
| Current case summary                             |
| Spironolactone adverse events                    |
| Hyperkalemia and endocrine effects lead.         |
+--------------------------------------------------+
| Follow-up actions                                |
| [Open review zone]                               |
| [Inspect sources]                                |
| [Keep monitoring]                                |
+--------------------------------------------------+
| Context panel sheet                              |
| Reasoning step                                   |
| Source scope                                     |
| Recommended move                                 |
| Constraints                                      |
+--------------------------------------------------+
```

---

## Component Map

```text
1. Launchpad workflow strip
2. Single query composer
3. Recents and suggested resumes
4. Active synthesis block
5. Inline follow-up actions
6. Right-panel workflow context
7. Optional candidate queue support layer
```

---

## Design Intent Summary

This wireframe makes three concrete changes:

- it keeps Discovery launchpad-first until the user starts or resumes work
- it promotes synthesis plus executable follow-ups over queue density
- it turns the right rail into a workflow-context panel rather than a generic detail drawer

The result should feel like a living investigation workspace rather than a dashboard or static queue.