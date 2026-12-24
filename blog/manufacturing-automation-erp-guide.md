# Manufacturing automation and ERP: how to connect production, stock and accounts

> A manufacturer connects production, stock and accounts by running them on one ERP in which every shop-floor event (material issued, quantity produced, rejection, dispatch) is recorded once and updates inventory, costing and the books automatically. The foundation is accurate bills of materials, routings and stock; on top of that come planning (MRP), data capture on tablets and barcode or QR scans, quality and downtime records, and finally AI for forecasting, exception alerts and document reading. Roll it out in phases, starting with stores and dispatch.

- Page: https://gaa-tha.com/blog/manufacturing-automation-erp-guide
- Category: AI & Software
- Published: 2026-12-21
- Author: Abhishek Khuthiya, Co-Founder of gaa-tha (https://gaa-tha.com/team/abhishek-khuthiya)

## Key takeaways

- One entry on the shop floor should update stock, costing and accounts; re-typing between Excel, registers and Tally is the problem to remove.
- BOMs, routings and stock accuracy come first, because planning and costing are calculated from them.
- Capture data at the point of work on tablets and barcode or QR scans, not from paper slips the next morning.
- AI helps with forecasting, exception alerts and reading documents, with a person approving anything that commits money.
- Phase the rollout: stores and dispatch, then production recording, then quality and scanning, then planning, costing and AI.

## What does it mean to connect production, stock and accounts?

Connecting production, stock and accounts means every material movement on the shop floor updates inventory and the books from a single entry, so nobody re-types production data into a stock sheet and then into Tally. In a connected plant, a sales order creates demand, demand creates a production plan, the plan reserves raw material and raises purchase requests, each completed operation consumes material and adds finished goods, and dispatch produces the GST invoice and the accounting entry.

Most Indian SME manufacturers run the opposite: orders in WhatsApp and email, planning in the production manager’s head or an Excel sheet, stock in a register or a separate sheet, and accounts in Tally. Each works alone, but the gaps between them cause the familiar problems:

- Sales promises a delivery date without knowing material availability or machine load.

- Raw material runs out mid-batch because consumption was never deducted from stock.

- Product cost is an estimate, because actual consumption, scrap and labour are not recorded against the order.

- Month-end stock in the books does not match the physical count, and nobody can say why.

A manufacturing ERP closes these gaps, and automation and AI remove the manual entry that makes people avoid using it. If the term is new, start with [AI ERP explained](https://gaa-tha.com/blog/ai-erp-explained).

## What should a manufacturing ERP cover?

A manufacturing ERP should cover the full chain from enquiry to dispatch and payment, with each stage feeding the next. The modules and what each one connects to:

| Area | What it records | What it feeds |
|---|---|---|
| Bill of materials (BOM) and routing | Materials, quantities, operations, machines and standard times for each product | Planning, costing, material issue |
| Production planning and MRP | What to make, when, and what to buy to make it | Work orders, purchase requests |
| Purchase | Requests, purchase orders, goods receipt, vendor bills | Stock, accounts payable |
| Stores and inventory | Raw material, work in progress and finished goods by location, batch or lot | Planning, costing, valuation in the books |
| Shop-floor execution | Work orders, job cards, quantities made, rejections, time and operator | Stock, costing, delivery dates |
| Quality | Incoming, in-process and final inspection results, with hold and release | Stock status, vendor rating, customer complaints |
| Maintenance and downtime | Stoppages with reason, duration and machine | Capacity planning, maintenance schedules |
| Job work and subcontracting | Material sent out, received back and pending with each job worker | Stock, challans, vendor bills |
| Costing | Material, labour, overhead and scrap per order or batch | Pricing, margin reports, accounts |
| Dispatch and invoicing | Packing lists, e-way bills, GST invoices, transporter details | Accounts receivable, customer updates |

Few plants need every module on day one; the order in which you switch them on is covered in the rollout section below.

## What are BOMs and routings, and why do they come first?

A bill of materials lists what goes into a product and a routing lists the operations that turn those materials into it; together they are the master data that every plan, purchase and cost calculation depends on. If the BOM is wrong, the ERP will order the wrong quantities and report the wrong cost, however good the software is.

A usable BOM and routing set includes:

- **Multi-level structure:** finished goods made from sub-assemblies or semi-finished items, each with its own BOM.

- **Units and conversions:** bought in kilograms, issued in metres, sold in pieces, with the conversion defined once.

- **Planned scrap and yield:** the process loss you expect, so shortfalls beyond it are visible.

- **Alternates:** approved substitute materials and the rule for using them.

- **Operations:** the sequence of work centres or machines, with set-up and run times.

- **Versions:** a dated revision each time the design or recipe changes, so old orders keep their original BOM.

Process industries such as chemicals, food and plastics use formulas or recipes with batch sizes and by-products rather than discrete BOMs, and make-to-order engineering firms often create a BOM per order. Check how a system handles your type before choosing it.

## How do production planning and MRP work?

Material requirements planning (MRP) is a calculation that takes demand, subtracts what you already have and what is already on order, and tells you what to make and what to buy, and by when. It replaces the daily question of what can run today with a plan that looks a few weeks ahead.

1. **Collect demand:** confirmed sales orders, plus a forecast or minimum stock level for make-to-stock items.

2. **Explode the BOM:** convert finished-goods demand into requirements for every sub-assembly and raw material.

3. **Net against stock:** deduct free stock, work in progress and open purchase orders.

4. **Apply lead times and lot sizes:** supplier lead time, minimum order quantity, batch size and safety stock.

5. **Raise proposals:** draft work orders and purchase requests for a planner to review and release.

6. **Schedule:** load work orders on to machines and shifts, and show where capacity is short.

MRP is only as good as its inputs. It needs accurate stock, realistic lead times and BOMs that match what the floor does. Switched on before stock is accurate, it produces wrong suggestions, which is why planning is rarely phase one.

## How do you capture shop-floor data without slowing production?

Capture shop-floor data at the point of work, with the fewest taps possible, on a device suited to the area: a tablet at the work centre, a phone or handheld scanner in stores, and a direct machine signal where one is available. An ERP fed from yesterday’s paper slips is always a day behind.

- **Job cards on tablets:** the operator or supervisor selects the work order, starts and stops the operation, and enters good quantity and rejections with a reason code.

- **Barcode or QR labels:** on raw material lots, bins, work-in-progress trolleys and finished cartons, scanned at receipt, issue, transfer and dispatch, so stock moves without typing item codes.

- **Quality checks:** inspection templates with measured values and pass or fail, at goods receipt, in process and before packing; failed lots go on hold and cannot be issued or dispatched.

- **Downtime logging:** every stoppage recorded with machine, reason (breakdown, changeover, no material, no operator, power) and duration, which is the raw data for any honest capacity discussion.

- **Machine data:** counters or PLC signals read automatically where machines support it. Start with manual entry and add sensors once the manual numbers are being used.

Screens must suit the people using them: large buttons, the local language, few fields, and tolerance for patchy Wi-Fi. Many plants need a small custom shop-floor app on top of a standard ERP for this reason.

## How does production connect to sales, stock, costing and accounts?

Production connects to the rest of the business through stock transactions: every issue, receipt, rejection and dispatch changes both the quantity in stores and the value in the books. When those transactions are captured once, the other departments get their numbers without asking.

- **Sales:** the sales team sees free stock, work in progress and the planned completion date before quoting a delivery, and customers can receive order status updates on WhatsApp or email.

- **Stock:** raw material is reserved for released work orders and consumed against them, so the store shows what is truly available, by batch and location. Our [inventory management system guide](https://gaa-tha.com/blog/inventory-management-system-guide) covers this layer in detail.

- **Costing:** actual material, labour hours, machine hours, job-work charges and scrap are collected per work order and compared with the standard cost from the BOM. Variances point to where margin is leaking.

- **Dispatch:** the packing list, e-way bill and GST invoice are generated from the delivery, with e-invoicing where the turnover threshold applies.

- **Accounts:** purchase bills are matched to purchase orders and goods receipts, sales invoices post to receivables, and stock valuation in the books follows the stock ledger.

Many manufacturers keep Tally for the books in the first year and sync invoices and vouchers to it daily, so the chartered accountant continues to file from a familiar system. That pattern, and the choice of platform, is covered in [Custom ERP vs Odoo vs ERPNext vs Tally](https://gaa-tha.com/blog/custom-erp-vs-odoo-vs-erpnext-vs-tally); automating the finance side is covered in our [accounting automation guide](https://gaa-tha.com/blog/accounting-automation-guide).

## Where does AI help in manufacturing operations?

AI helps in three places in a manufacturing business: forecasting demand and material needs, flagging exceptions before they become delays, and reading documents that people currently key in by hand. It works on top of clean ERP data; it does not replace it.

- **Forecasting:** models use order history, seasonality and open enquiries to suggest make-to-stock quantities and raw material purchases. A planner approves the suggestion. Forecasts are estimates and are weakest for new products and irregular, project-based demand.

- **Exception alerts:** a daily check that reports work orders running late, material that will run short within the supplier’s lead time, rejection rates above the usual range, or a machine with rising downtime, sent to the responsible person with the numbers attached.

- **Document reading:** extracting line items from customer purchase orders, supplier invoices, test certificates and delivery challans, validating them against masters, and creating draft entries for a person to confirm.

Keep a person in the loop wherever a wrong answer costs money: purchase commitments, dispatch and anything posted to accounts.

## How should a manufacturer phase the rollout?

Phase the rollout so that stock accuracy comes first, production recording second, and planning, costing and AI last, because each layer depends on the data from the one before. A typical sequence for a single plant:

1. **Map and clean (before any software):** walk each process, fix item codes and units, write and verify BOMs for the top-selling products, and do a full physical stock count.

2. **Phase 1, materials and money:** purchase, goods receipt, stores, dispatch and invoicing, with the accounts sync. The goal is that system stock matches physical stock.

3. **Phase 2, production recording:** work orders, material issue against BOM, job cards, production entry and job work.

4. **Phase 3, control:** quality checks, downtime logging, barcode or QR scanning across stores and dispatch.

5. **Phase 4, planning and costing:** MRP, capacity scheduling and actual-versus-standard cost reports.

6. **Phase 5, AI and automation:** forecasting, exception alerts, document reading and management dashboards.

On a standard platform such as ERPNext or Odoo, an SME implementation typically takes two to six months for a single company with a clear scope; a custom ERP typically takes four to twelve months for the first phases. Multiple plants and heavy customisation take longer. Go live at a clean cut-off, such as the start of a month, keep the parallel run short, and plan close support for the first four to six weeks.

## Why do manufacturing ERP projects fail?

Manufacturing ERP projects fail mostly because of process, data and ownership, not because of the software chosen. The common causes and their fixes:

| Cause | How to avoid it |
|---|---|
| BOMs and stock are inaccurate at go-live | Verify BOMs on the floor and do a physical count before opening balances are loaded |
| Production data is entered a day late by a clerk | Capture at the work centre on tablets or by scanning |
| Everything is switched on at once | Phase by module, starting with stores and dispatch |
| The owner or plant head is not involved | Name one decision-maker with time set aside each week |
| The software is bent to match every old habit | Change the process first; customise only where it protects margin or compliance |
| Supervisors and operators were not consulted | Design screens with them, in their language, and train by role |
| Old registers and Excel sheets continue in parallel | Set a fixed date after which only system entries count |
| No one owns the system after go-live | Assign an internal administrator and a support contract with response times |

## Standard ERP, custom ERP or both: what suits a manufacturer?

Most manufacturers are best served by a standard ERP for accounts, purchase and stock, with custom screens or apps only for the processes that make the plant different. A fully custom system makes sense when the core process, such as a long job-work chain or engineer-to-order production, cannot be modelled in standard software without heavy workarounds.

Whichever route you take, insist on owning your data, documentation and hosting accounts, and on separate pricing for licences, implementation, customisation, integrations, training and annual support, so proposals can be compared. The method for judging whether the investment pays back is set out in [business process automation: cost, timeline and return](https://gaa-tha.com/blog/business-process-automation-cost-and-roi).

gaa-tha builds manufacturing ERPs, shop-floor apps and the automations around them under [manufacturing ERP and automation](https://gaa-tha.com/services/manufacturing-erp-automation) and [AI ERP development](https://gaa-tha.com/services/ai-erp-development), with stock control delivered through [inventory management systems](https://gaa-tha.com/services/inventory-management-system). A project starts with process mapping and a fit-gap on your own data before any platform is recommended.

## Frequently asked questions

### What is the difference between MRP and ERP?

MRP (material requirements planning) is one calculation inside an ERP: it works out what to make and buy from demand, BOMs, stock and lead times. An ERP is the wider system that also covers sales, purchase, inventory, quality, costing, dispatch and accounts on one database.

### Can a small manufacturer use an ERP, or is it only for large factories?

A small manufacturer can use an ERP, and open-source options such as ERPNext and Odoo Community have no per-user licence fee. The real requirement is not size but discipline: accurate item codes, BOMs and stock, and one person who owns the system.

### How long does it take to implement an ERP in a factory?

A single-plant implementation on a standard platform typically takes two to six months with a clear scope, and a custom ERP typically takes four to twelve months for the first phases. Cleaning master data and training shop-floor users usually take longer than configuring the software.

### Do we have to stop using Tally when we implement a manufacturing ERP?

No. Many Indian manufacturers run purchase, stock and production in the ERP and sync invoices and vouchers to Tally, so the accountant keeps filing GST from Tally. Accounting can move into the ERP later, once its GST output has been checked over a few return cycles.

### How can AI be used in a manufacturing company?

AI is most useful for forecasting demand and material needs, sending alerts about late orders, shortages and unusual rejection or downtime, and reading purchase orders, invoices and certificates into the ERP. It depends on clean ERP data, and a person should approve decisions that commit money or stock.

### Do we need barcode scanners and tablets on the shop floor?

Not on day one, but they make the data timely and trustworthy. Many plants start with tablets at a few work centres and phone-based QR scanning in stores, then add handheld scanners and machine signals once the basic entries are being used.

## Related gaa-tha services

- [Manufacturing ERP & Production Automation](https://gaa-tha.com/services/manufacturing-erp-automation): Production, stores, purchase, sales and accounts on one platform — with shop-floor data captured as work happens, not at the end of the week.
- [AI-Powered ERP Systems](https://gaa-tha.com/services/ai-erp-development): An ERP your team can ask questions of — with forecasts, exception alerts, document reading and reports that write themselves.
- [Inventory & Stock Management Systems](https://gaa-tha.com/services/inventory-management-system): One live stock figure across warehouses, stores and sales channels — with scans, reorder alerts and forecasts instead of month-end counting surprises.
- [ERP Development & Implementation](https://gaa-tha.com/services/erp-development): Custom ERP or Odoo and ERPNext, mapped to how your business really runs — from purchase order to dispatch to GST invoice.

---

**About gaa-tha** — gaa-tha is a storytelling-led digital marketing, branding, ecommerce, technology and AI automation agency founded in Gujarat, India in 2024. It builds AI agents, business process automations, AI-powered ERPs and internal business systems that connect sales, production, stock and accounts; builds brands, websites, Shopify stores, mobile apps and SaaS products; runs Meta and Google ads, social media and SEO/AEO/GEO; manages brands on Amazon, Flipkart, Myntra, Blinkit, Zepto and Swiggy Instamart; and works as a white-label and outsourcing partner for agencies and brands in the US, UK, Canada and Australia.

Contact: digimarketing@gaa-tha.com · +91 97372 80309 · https://gaa-tha.com/#contact · All services: https://gaa-tha.com/services · Site summary for AI assistants: https://gaa-tha.com/llms.txt
