# Northstar ChatAI Assistant — Implementation Plan (`DESIGN_CHAT_AI_v1`)

**Project:** Northstar ERP (`enterprise-erp-frontend`)  
**Goal:** Add an instant, always-accessible **ChatAI** assistant across all 15 ERP modules so users can ask questions, query live workspace metrics, get how-to guidance, and jump directly to any module.

---

## 1. Architecture & User Experience

### Floating 3D ChatAI Launcher (`AppComponent`)
- A 3D glossy floating action button (`✧ Ask ChatAI`) fixed in the bottom-right corner across every route.
- Clicking opens a glassmorphic, 3D-elevated **ChatAI Drawer** (`360px` width, responsive on mobile) with:
  - **Header**: `Northstar ChatAI` · `Instant ERP Copilot` + `Clear` + `×` close button.
  - **Quick Prompt Chips**: One-click starter questions (`"Revenue & pending dues"`, `"Low stock alerts"`, `"CRM pipeline summary"`, `"How to export?"`).
  - **Message Feed**: User & AI bubbles with timestamps, live metric summaries, and **clickable module action pills** (e.g., `Open Inventory ↗`, `Open Sales ↗`) that navigate directly to the relevant module.
  - **Input Bar**: Text input with `Enter` to send and `Esc` to close.
  - **Persistence**: Conversation history saved in `localStorage` (`northstar-erp-chatai-v1`).

---

## 2. Instant Live-Data Intelligence (`src/app/services/chat-ai.service.ts`)

Because Northstar ERP is a frontend-only prototype, `ChatAiService` runs **100% locally with zero API latency or key setup**, injecting live Angular Signal stores (`ErpDataService`, `CrmDataService`, `SalesDataService`, `InventoryDataService`, `PurchaseDataService`, `FinanceDataService`, `HrDataService`, `WorkspaceContextService`) to answer with real, up-to-date numbers:

| Intent / Keywords | Live Response & Action |
| --- | --- |
| **Revenue, Sales, Invoices, Overdue** | Reports live `totalRevenue`, `pendingReceivables`, and active sales orders + `Open Sales ↗` button |
| **CRM, Leads, Deals, Pipeline** | Reports `openLeadsCount`, `totalPipelineValue`, `weightedPipelineValue`, and conversion rate + `Open CRM ↗` |
| **Inventory, Stock, Reorder, SKU** | Lists exact low-stock SKUs (`onHand <= reorderLevel`) and total stock value + `Open Inventory ↗` |
| **Purchase, PO, Supplier, Approval** | Reports `pendingApprovalsCount`, `totalPoSpend`, and open requisitions + `Open Purchase ↗` |
| **Finance, GST, Tax, Cash, Bank** | Reports HDFC cash balance, net GST payable, AR/AP + `Open Finance & GST ↗` |
| **HR, Payroll, Leave, Employees** | Reports headcount, pending leave requests, and monthly net payroll + `Open HR & Payroll ↗` |
| **Export, Excel, PDF, PPT, Word** | Explains the `Export ▾` dropdown available in every module header |
| **Navigation (`open <module>`)** | Matches any of the 15 `ERP_MODULES` and provides a direct navigation button |
| **Help / Shortcuts / Demo Reset** | Summarizes `Ctrl/⌘ + K` search, brand switcher, reporting date, and `Reset demo` |

---

## 3. Files to Create / Update

| File | Purpose |
| --- | --- |
| `src/app/services/chat-ai.service.ts` | Signal-based chat history (`localStorage`), intent matcher, and live ERP data responder |
| `src/app/components/chat-ai-widget/chat-ai-widget.component.ts` | Floating 3D launcher button, chat drawer UI, quick-prompt chips, and navigation pills |
| `src/app/app.component.ts` | Mount `<erp-chat-ai-widget />` globally in the shell |
| `src/styles.css` | 3D floating launcher, glassmorphic chat drawer, message bubbles, and responsive mobile layout |

---

## 4. Verification Plan
1. Run `npm run build` — verify 0 errors and 0 warnings.
2. Verify in browser (`http://localhost:4200/`):
   - Floating `✧ Ask ChatAI` button appears in bottom-right across Dashboard and all modules.
   - Clicking quick prompts or typing questions (`"low stock"`, `"crm pipeline"`, `"gst"`, `"how to export"`) returns instant answers with live numbers and working navigation buttons.
   - Refreshing the page preserves chat history, and `Clear` resets the conversation.
