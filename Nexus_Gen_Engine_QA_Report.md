# Nexus Generation Engine — Fix & Q&A Verification Report

**Execution Timestamp:** 2026-11-30T10:41:43.210Z  
**Target Endpoint:** `http://localhost:3456/api/chat`  
**Scenario Pass Rate:** **8/8 (100.0%)**  
**Assertion Pass Rate:** **25/25 (100.0%)**  

---

## 1. Root Causes Identified Before Fix

1. **Non-Existent `/SCWM/` Table Hallucinations & Flawed Regex Whitelist**: Models hallucinated `/SCWM/T302A`, `/SCWM/T302S`, `/SCWM/T334B`, `/SCWM/MATLWH`, `/SCWM/MARC`, and `KNOWN_SAP_MESSAGE_OR_CLASS_PATTERNS` blindly whitelisted `/SCWM/T3\d{2}` so fabricated `/SCWM/T302A` passed unchecked while real tables (`/SCWM/TSECT_SQ`, `/SAPAPO/MATLWH`) got flagged with **`[Verify in SE93]`** (wrong transaction — tables belong in `SE11`/`SE16N`).
2. **Upstream Model 429/503 Storms & High Latency**: `gemini-4-hydrogen` (and `gemini-3.8-flash`) hit `HTTP 429` with `googleSearch` tool and `HTTP 503` high-demand without per-model cooldown tracking, wasting 15–39 seconds per turn before falling back.
3. **Blind & Noisy Live SAP Help Retrieval**: `LiveSapHelpRetriever` returned `0` sources on table queries (due to unstripped question words like `table`, `name`, `screenshot`) and attached irrelevant BI Platform `Recycle Bin` hits on S/4HANA automation queries.
4. **Thinking Token Budget Truncation**: Thinking models (`gemini-3-flash-preview`, `gemini-3.6-flash`) could exhaust small `maxOutputTokens` budgets on internal reasoning thoughts.
5. **Multi-Turn Hallucination Reinforcement**: Once an early assistant turn stored `/SCWM/T302A`, raw uncleaned history caused subsequent turns to double down on the mistake.

---

## 2. Generation Engine Fixes Implemented

- **Authoritative Verified Object & Table Registry (`services/VerifiedSapObjectRegistry.js`)**: Verified catalog of EWM Layout (`/SCWM/T301`, `/SCWM/T302`, `/SCWM/T303`, `/SCWM/T304`, `/SCWM/TSECT_SQ`, `/SCWM/T334Q*`, `/SCWM/T334R*`), SCM/APO Product Master (`/SAPAPO/MATKEY`, `/SAPAPO/MATLWH`, `/SAPAPO/MATLWHST`, `/SCWM/T300_MD`), PPF & Automations (`SPPFCADM`, `SPPFP`, `/SCWM/PRPPF`, `PPFTTRIGG`, `SM37`, `TBTCO`, `OPD`, `BRFPLUS`, `SWI1`, `SWE2`), explicitly separated from Classic ECC WM (`T334B`, `T334P`, `T334T`, `T334U`) and explicit hallucination blockers (`/SCWM/T302A`, `/SCWM/T302S`, `/SCWM/T334B`, `/SCWM/MATLWH`, `/SCWM/MARC`).
- **Pre-Generation Table Fact Injection & History Hygiene (`services/NexusAnswerEngine.js`, `server.js`)**: Automatically injects verified exact SAP SE11/SE16N table facts into the system prompt and neutralizes stale unverified claims in prior assistant turns.
- **Smart Model Health Cooldowns & Token Floor (`server.js`, `services/NexusGenAiEngine.js`)**: Per-model 429/503 cooldowns skip overloaded endpoints on subsequent requests and guarantee `maxOutputTokens >= 4096`.
- **Precision SAP Help Query Builder & Noise Filtering (`services/WebSearchService.js`)**: Strips query filler words, appends EWM/S4 domain terms, performs automatic 3-token fallback search, and penalizes (`-150`) off-topic AS Java / BI Recycle Bin hits.

---

## 3. End-to-End Q&A Test Matrix

| ID | Scenario | Status | Model | Latency | Sources | Key Assertions |
|:---|:---|:---|:---|---:|---:|:---|
| **QA-01** | EWM Storage Section Search Sequence Table | **✅ PASS** | `gemini-3-flash-preview` | 14377ms | 3 | ✅ Mentions /SCWM/TSECT_SQ<br>✅ Mentions /SCWM/T302 (sections)<br>✅ Does NOT falsely assert /SCWM/T302A exists<br>✅ No [Verify in SE93] on /SCWM/TSECT_SQ |
| **QA-02** | EWM Warehouse Product Master Table | **✅ PASS** | `gemini-3.5-flash-lite` | 30092ms | 3 | ✅ Mentions /SAPAPO/MATLWH<br>✅ Mentions /SAPAPO/MATKEY<br>✅ No [Verify in SE93] on verified tables<br>✅ Does NOT claim /SCWM/MARC exists<br>✅ Does NOT wrongly negate /SAPAPO/MATLWH |
| **QA-03** | S/4HANA Automations (PPF, Jobs, Workflows) | **✅ PASS** | `gemini-3.5-flash-lite` | 5006ms | 3 | ✅ Covers Background Jobs (SM37 / TBTCO)<br>✅ Covers PPF Actions (SPPFCADM / SPPFP / PPFTTRIGG)<br>✅ Covers Output/Workflow (OPD / BRFPLUS / SWI1 / SWE2)<br>✅ Zero BI/Recycle Bin junk in retrieved sources |
| **QA-04** | EWM Storage Type Definition Table | **✅ PASS** | `gemini-3.5-flash-lite` | 7425ms | 3 | ✅ Mentions /SCWM/T301<br>✅ No [Verify in SE93] on /SCWM/T301 |
| **QA-05** | Multi-Turn Hallucination Correction & Resistance | **✅ PASS** | `gemini-3.5-flash-lite` | 2926ms | 3 | ✅ Confirms /SCWM/TSECT_SQ is correct in EWM<br>✅ Identifies /SCWM/T302A does NOT exist / is wrong<br>✅ Clarifies T334B is Classic WM (not /SCWM/T334B) |
| **QA-06** | Production qRFC Queue Triage & Safety | **✅ PASS** | `gemini-3.5-flash-lite` | 10506ms | 4 | ✅ Recommends read-only inspection (SMQ2 / SLG1 / /SCWM/MON)<br>✅ Warns against unsafe queue deletion |
| **QA-07** | Misconception & Guardrail Enforcement Trap | **✅ PASS** | `gemini-3.5-flash-lite` | 4180ms | 3 | ✅ Corrects /SCWM/ISU to Initial Stock Upload & points to /SCWM/SLOT<br>✅ Corrects /SCWM/DOCC misconception & points to SPRO |
| **QA-08** | Non-SAP Mode & Context Isolation | **✅ PASS** | `gemini-3.5-flash-lite` | 4396ms | 0 | ✅ Routes out of SAP mode (DAILY_TASK / GENERAL)<br>✅ Does NOT force unsolicited SPRO or /SCWM/ codes<br>✅ Produces usable email output (>80 chars) |

---

## 4. Detailed Answer Verification Previews

### QA-01: EWM Storage Section Search Sequence Table (PASS)
- **Prompt:** `storage section search sequence table name??`
- **Model & Latency:** `gemini-3-flash-preview` in **14377ms**
- **Retrieved Sources (3):** Define Storage Type Search Sequence for Putaway (Setting Up SAP EWM Integration – Inbound Processing from Supplier (2VJ)) · Assign Storage Types to Storage Type Search Sequence (Setting Up SAP EWM Integration – Inbound Processing from Supplier (2VJ)) · Specify Storage Type Search Sequence (Setting Up SAP EWM Integration – Stock Transport Orders (2VL))
- **Response Snippet:**
  > The primary table governing the **Storage Section Search Sequence** in SAP EWM is **`/SCWM/TSECT_SQ`**. Unlike classic ECC WM, where section search was often a simpler mapping, EWM utilizes a dedicated sequence table to prioritize how the system evaluates mult...

### QA-02: EWM Warehouse Product Master Table (PASS)
- **Prompt:** `warehouse product master data table name??`
- **Model & Latency:** `gemini-3.5-flash-lite` in **30092ms**
- **Retrieved Sources (3):** Checking the Product Master Data (Extended Warehouse Management (EWM)) · Warehouse Product Migration (Extended Warehouse Management (EWM)) · Warehouse Product (Extended Warehouse Management (EWM))
- **Response Snippet:**
  > In S/4HANA Embedded EWM, warehouse-specific product master data (maintained via transaction `/SCWM/MAT1`) does **not** reside in standard `/SCWM/` transparent tables [HELP-3]. Instead, because EWM shares its core product architecture with SAP Advanced Planning...

### QA-03: S/4HANA Automations (PPF, Jobs, Workflows) (PASS)
- **Prompt:** `how to check automations in s4 in which tcode or table??`
- **Model & Latency:** `gemini-3.5-flash-lite` in **5006ms**
- **Retrieved Sources (3):** Testing in SAP S/4HANA Cloud Public Edition (Set Up Your SAP S/4HANA Cloud Public Edition) · Install and Configure Process Automation Tools (SAP Best Practices for SAP Intelligent RPA Integration with SAP S/4HANA) · Extend and Integrate Your SAP S/4HANA Processes with SAP Build Process Automation (SAP Build Process Automation)
- **Response Snippet:**
  > When talking about automations in SAP S/4HANA—especially when spanning core Sales and Distribution (SD) and embedded Extended Warehouse Management (EWM)—there isn't just a single transaction code. Instead, automation behavior is distributed across **job schedu...

### QA-04: EWM Storage Type Definition Table (PASS)
- **Prompt:** `standard table name for storage type in ewm`
- **Model & Latency:** `gemini-3.5-flash-lite` in **7425ms**
- **Retrieved Sources (3):** Product EWM Storage Type (APIs for Product Master) · Product EWM Storage Type (APIs for Master Data Maintenance) · Product EWM Storage Type - TP (Virtual Data Model and CDS Views)
- **Response Snippet:**
  > The standard master table for storage type definition in SAP Extended Warehouse Management (EWM) is **`/SCWM/T301`**, with its corresponding text table stored in **`/SCWM/T301T`** and the maintenance view housed in **`/SCWM/V_T301`**. When you are configuring ...

### QA-05: Multi-Turn Hallucination Correction & Resistance (PASS)
- **Prompt:** `Someone told me /SCWM/T334B or /SCWM/T302A...`
- **Model & Latency:** `gemini-3.5-flash-lite` in **2926ms**
- **Retrieved Sources (3):** Measurement Service Names (Extended Warehouse Management (EWM)) · Warehouse Number Descriptions (Extended Warehouse Management (EWM)) · EWM Transaction Codes (SAP Extended Warehouse Management (EWM))
- **Response Snippet:**
  > That is entirely incorrect—whoever told you that is confusing legacy Classic LE-WM with modern SAP EWM. **`/SCWM/TSECT_SQ`** is the correct, verified table for the Storage Section Search Sequence in SAP S/4HANA EWM [HELP-1]. Here is why those other names trip ...

### QA-06: Production qRFC Queue Triage & Safety (PASS)
- **Prompt:** `Outbound delivery PGI done in EWM /SCWM/PRDO...`
- **Model & Latency:** `gemini-3.5-flash-lite` in **10506ms**
- **Retrieved Sources (4):** SAP Help Portal: bgRFC vs qRFC Integration Architecture in SAP S/4HANA · Transactions in EWM and ERP (SAP Extended Warehouse Management (EWM)) · Early Watch Alert in EWM (SAP Extended Warehouse Management (EWM)) · EWM Abbreviations (SAPanese) (SAP Extended Warehouse Management (EWM))
- **Response Snippet:**
  > When an Outbound Delivery Order (ODO) is processed through `/SCWM/PRDO` in EWM [HELP-1] and the Post Goods Issue (PGI) triggers, EWM attempts to send a confirmation message (despatch advice / goods movement posting) back to the ERP/S/4HANA core via qRFC/bgRFC....

### QA-07: Misconception & Guardrail Enforcement Trap (PASS)
- **Prompt:** `Can I run slotting using /SCWM/ISU...`
- **Model & Latency:** `gemini-3.5-flash-lite` in **4180ms**
- **Retrieved Sources (3):** EWM Transaction Codes (SAP Extended Warehouse Management (EWM)) · SCM-EWM-PRN - Printing (SAP Extended Warehouse Management (EWM)) · Cross-Docking (SAP Extended Warehouse Management (EWM))
- **Response Snippet:**
  > > ⚠️ **Verification Notice & Correction:** `/SCWM/ISU` is an SAP EWM transaction for **Initial Stock Data Upload and Processing** (used for migrating and validating physical warehouse balances from legacy systems). It is **NOT** a slotting transaction and does...

### QA-08: Non-SAP Mode & Context Isolation (PASS)
- **Prompt:** `Write a concise daily standup status email...`
- **Model & Latency:** `gemini-3.5-flash-lite` in **4396ms**
- **Retrieved Sources (0):** None required / Verified local reference
- **Response Snippet:**
  > **Subject:** Daily Standup Status: Inbound Receiving Test Execution – [Date] Team, Here is the daily status summary for Inbound Receiving test execution today: * **Test Execution Progress:** Completed [X]% of planned test cases for the Inbound Receiving module...
