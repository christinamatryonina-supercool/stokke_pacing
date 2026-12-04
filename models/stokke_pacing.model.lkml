connection: "snowflake-dwh"

include: "/views/*.view.lkml"                # include all views in the views/ folder in this project
include: "/dashboards/*.dashboard.lookml"    # LookML dashboards copied from the search dashboard template

explore: stokke_pacing_looker_dtable {}

# Budget input sheet; standalone, no joins.
explore: stokke_budget_pacing {
  label: "Budget Pacing – Stokke"
  description: "Stokke budgets by period and segment, from the budget input sheet."
}
