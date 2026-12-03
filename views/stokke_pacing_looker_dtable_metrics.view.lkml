# =============================================================================
# Metric layer for the Search dashboards (Looker port of the Data Studio
# "Search Template" report).
#
# This is a REFINEMENT of the generated base view, so the generated file
# `views/stokke_pacing_looker_dtable.view.lkml` stays untouched.
#
# It adds:
#   * Time helpers (ISO week, week start/end) used by the WoW Overview tab.
#   * The metric layer (Impressions, Clicks, Cost, Conversions, CTR, CPC, CPA,
#     Conversion Rate, ROAS, Impression Share, Lost IS ...).
#   * Parameter-driven "Select Metric" / "Select Date Granularity" /
#     "Segment vs Segment" fields that reproduce the Data Studio dropdowns.
# =============================================================================

include: "/views/stokke_pacing_looker_dtable.view.lkml"

view: +stokke_pacing_looker_dtable {

  # ===========================================================================
  # Time helpers
  # ===========================================================================

  dimension: iso_week {
    group_label: "Date"
    label: "ISO #"
    description: "ISO week number of the year (1-53)."
    type: number
    sql: WEEKISO(${date_raw}) ;;
    value_format_name: id
  }

  dimension: iso_week_label {
    group_label: "Date"
    label: "ISO Week"
    description: "ISO week number rendered as 'Week NN'."
    type: string
    sql: 'Week ' || TO_CHAR(WEEKISO(${date_raw})) ;;
    order_by_field: iso_week
  }

  dimension: week_start_date {
    group_label: "Date"
    label: "Week Start"
    description: "Monday of the ISO week the row belongs to."
    type: date
    convert_tz: no
    datatype: date
    sql: DATE_TRUNC('week', ${date_raw}) ;;
  }

  dimension: week_end_date {
    group_label: "Date"
    label: "Week End"
    description: "Sunday of the ISO week the row belongs to."
    type: date
    convert_tz: no
    datatype: date
    sql: DATEADD('day', 6, DATE_TRUNC('week', ${date_raw})) ;;
  }

  # ===========================================================================
  # Metric layer
  # ===========================================================================

  measure: total_impressions {
    group_label: "Metrics"
    label: "Impressions"
    description: "Total impressions served."
    type: sum
    sql: ${impressions} ;;
    value_format: "[>=1000000]0.0,,\"M\";[>=1000]0.0,\"K\";#,##0"
    drill_fields: [performance_drill*]
  }

  # ===========================================================================
  # Scorecards — Dump Tables tab
  # ===========================================================================
  # The value shown is the metric over the period selected in the dashboard's
  # "Date Range" filter, and the comparison is the same metric over the
  # immediately preceding period of EQUAL LENGTH (pick 85 days -> compares
  # against the 85 days before that).
  #
  # The scorecard tiles listen to "Date Range" through `scorecard_date_range`
  # (a templated filter) instead of `date_date`. That is deliberate: a plain
  # field filter becomes a WHERE clause, which would strip the previous
  # period's rows out of the query and make the comparison impossible to
  # compute. The templated filter only injects the selected dates where the
  # liquid tags below reference them, leaving the row set intact.
  # ===========================================================================

  filter: scorecard_date_range {
    group_label: "Date"
    label: "Date Range"
    description: "Period for the scorecards. The comparison uses the preceding period of the same length."
    type: date
  }

  dimension: scorecard_period_days {
    hidden: yes
    type: number
    sql: {% if scorecard_date_range._is_filtered %}
           DATEDIFF('day', {% date_start scorecard_date_range %}, {% date_end scorecard_date_range %})
         {% else %}
           NULL
         {% endif %} ;;
  }

  dimension: in_current_period {
    hidden: yes
    type: yesno
    sql: {% if scorecard_date_range._is_filtered %}
           ${date_raw} >= {% date_start scorecard_date_range %}
           AND ${date_raw} < {% date_end scorecard_date_range %}
         {% else %}
           TRUE
         {% endif %} ;;
  }

  dimension: in_previous_period {
    hidden: yes
    type: yesno
    sql: {% if scorecard_date_range._is_filtered %}
           ${date_raw} >= DATEADD('day', -${scorecard_period_days}, {% date_start scorecard_date_range %})
           AND ${date_raw} < {% date_start scorecard_date_range %}
         {% else %}
           FALSE
         {% endif %} ;;
  }

  # --------------------------------------------------------------- Impressions

  measure: impressions_current_period {
    hidden: yes
    type: sum
    sql: ${impressions} ;;
    filters: [in_current_period: "yes"]
  }

  measure: impressions_previous_period {
    hidden: yes
    type: sum
    sql: ${impressions} ;;
    filters: [in_previous_period: "yes"]
  }

  measure: impressions_current_display {
    group_label: "Metrics"
    label: "Impressions"
    type: number
    sql: ${impressions_current_period} ;;
    value_format: "[>=1000000]0.0,,\"M\";[>=1000]0.0,\"K\";#,##0"

    link: {
      label: "1. Ver Por Channel (Pie Chart)"
      url: "/explore/stokke_pacing/stokke_pacing_looker_dtable?fields=stokke_pacing_looker_dtable.channel,stokke_pacing_looker_dtable.total_impressions&vis=%7B%22type%22%3A%22looker_pie%22%7D"
    }
    link: {
      label: "2. Ver Por Mes (Bar Chart)"
      url: "/explore/stokke_pacing/stokke_pacing_looker_dtable?fields=stokke_pacing_looker_dtable.date_month,stokke_pacing_looker_dtable.total_impressions&sorts=stokke_pacing_looker_dtable.date_month&vis=%7B%22type%22%3A%22looker_bar%22%7D"
    }
    link: {
      label: "3. Ver Tabla Completa"
      url: "/explore/stokke_pacing/stokke_pacing_looker_dtable?fields=stokke_pacing_looker_dtable.campaign,stokke_pacing_looker_dtable.total_impressions&vis=%7B%22type%22%3A%22looker_grid%22%7D"
    }
  }

  measure: impressions_pop_change {
    group_label: "Metrics"
    label: "% Δ Vs Previous Period"
    type: number
    sql: (${impressions_current_period} - ${impressions_previous_period})
         / NULLIF(${impressions_previous_period}, 0) ;;
    value_format_name: percent_1
  }

  # -------------------------------------------------------------------- Clicks

  measure: clicks_current_period {
    hidden: yes
    type: sum
    sql: ${clicks} ;;
    filters: [in_current_period: "yes"]
  }

  measure: clicks_previous_period {
    hidden: yes
    type: sum
    sql: ${clicks} ;;
    filters: [in_previous_period: "yes"]
  }

  measure: clicks_current_display {
    group_label: "Metrics"
    label: "Clicks"
    type: number
    sql: ${clicks_current_period} ;;
    value_format: "[>=1000000]0.0,,\"M\";[>=1000]0.0,\"K\";#,##0"
    drill_fields: [campaign, clicks_current_display]
  }

  measure: clicks_pop_change {
    group_label: "Metrics"
    label: "% Δ Vs Previous Period"
    type: number
    sql: (${clicks_current_period} - ${clicks_previous_period})
         / NULLIF(${clicks_previous_period}, 0) ;;
    value_format_name: percent_1
  }

  # ---------------------------------------------------------------------- Cost

  measure: cost_current_period {
    hidden: yes
    type: sum
    sql: ${cost} ;;
    filters: [in_current_period: "yes"]
  }

  measure: cost_previous_period {
    hidden: yes
    type: sum
    sql: ${cost} ;;
    filters: [in_previous_period: "yes"]
  }

  measure: cost_current_display {
    group_label: "Metrics"
    label: "Cost"
    type: number
    sql: ${cost_current_period} ;;
    value_format: "[>=1000000]$0.0,,\"M\";[>=1000]$0.0,\"K\";$#,##0"

    link: {
      label: "Ver Por Channel (Bar Chart)"
      url: "/explore/stokke_pacing/stokke_pacing_looker_dtable?fields=stokke_pacing_looker_dtable.channel,stokke_pacing_looker_dtable.total_cost&vis=%7B%22type%22%3A%22looker_bar%22%7D"
    }
  }

  measure: cost_pop_change {
    group_label: "Metrics"
    label: "% Δ Vs Previous Period"
    type: number
    sql: (${cost_current_period} - ${cost_previous_period})
         / NULLIF(${cost_previous_period}, 0) ;;
    value_format_name: percent_1
  }

  # --------------------------------------------------------------- Conversions

  measure: conversions_current_period {
    hidden: yes
    type: sum
    sql: ${total_conversions} ;;
    filters: [in_current_period: "yes"]
  }

  measure: conversions_previous_period {
    hidden: yes
    type: sum
    sql: ${total_conversions} ;;
    filters: [in_previous_period: "yes"]
  }

  measure: conversions_current_display {
    group_label: "Metrics"
    label: "Conversions"
    description: "Mixes conversion definitions across publishers – filter Conversion Type or Publisher for cross-channel comparisons."
    type: number
    sql: ${conversions_current_period} ;;
    value_format: "[>=1000000]0.0,,\"M\";[>=1000]0.0,\"K\";#,##0"

    link: {
      label: "Ver Por Mes (Line Chart)"
      url: "/explore/stokke_pacing/stokke_pacing_looker_dtable?fields=stokke_pacing_looker_dtable.date_month,stokke_pacing_looker_dtable.total_conversions_measure&sorts=stokke_pacing_looker_dtable.date_month&vis=%7B%22type%22%3A%22looker_line%22%7D"
    }
  }

  measure: conversions_pop_change {
    group_label: "Metrics"
    label: "% Δ Vs Previous Period"
    description: "Mixes conversion definitions across publishers – filter Conversion Type or Publisher for cross-channel comparisons."
    type: number
    sql: (${conversions_current_period} - ${conversions_previous_period})
         / NULLIF(${conversions_previous_period}, 0) ;;
    value_format_name: percent_1
  }

  # ----------------------------------------------------------------------- CTR
  # Ratio of sums for each period (SUM(clicks)/SUM(impressions)), never an
  # average of per-row ratios.

  measure: ctr_current_period {
    hidden: yes
    type: number
    sql: ${clicks_current_period} / NULLIF(${impressions_current_period}, 0) ;;
  }

  measure: ctr_previous_period {
    hidden: yes
    type: number
    sql: ${clicks_previous_period} / NULLIF(${impressions_previous_period}, 0) ;;
  }

  measure: ctr_current_display {
    group_label: "Metrics"
    label: "CTR"
    type: number
    sql: ${ctr_current_period} ;;
    value_format_name: percent_2
    drill_fields: [campaign, ctr_current_display]
  }

  measure: ctr_pop_change {
    group_label: "Metrics"
    label: "% Δ Vs Previous Period"
    type: number
    sql: (${ctr_current_period} - ${ctr_previous_period})
         / NULLIF(${ctr_previous_period}, 0) ;;
    value_format_name: percent_1
  }

  # ----------------------------------------------------------------------- CPA
  # The conversions component also carries the Conversion Type isolation
  # filter, so the Conversion Type dashboard filter only moves conversion
  # metrics and leaves Cost untouched.

  measure: conversions_current_period_filtered {
    hidden: yes
    type: sum
    sql: ${total_conversions} ;;
    filters: [in_current_period: "yes", conversion_type_matches_filter: "yes"]
  }

  measure: conversions_previous_period_filtered {
    hidden: yes
    type: sum
    sql: ${total_conversions} ;;
    filters: [in_previous_period: "yes", conversion_type_matches_filter: "yes"]
  }

  measure: cpa_current_period {
    hidden: yes
    type: number
    sql: ${cost_current_period} / NULLIF(${conversions_current_period_filtered}, 0) ;;
  }

  measure: cpa_previous_period {
    hidden: yes
    type: number
    sql: ${cost_previous_period} / NULLIF(${conversions_previous_period_filtered}, 0) ;;
  }

  measure: cpa_current_display {
    group_label: "Metrics"
    label: "CPA"
    type: number
    sql: ${cpa_current_period} ;;
    value_format: "[>=1000000]$0.0,,\"M\";[>=1000]$0.0,\"K\";$#,##0"

    link: {
      label: "Ver Por Channel (Bar Chart)"
      url: "/explore/stokke_pacing/stokke_pacing_looker_dtable?fields=stokke_pacing_looker_dtable.channel,stokke_pacing_looker_dtable.cpa_filtered&vis=%7B%22type%22%3A%22looker_bar%22%7D"
    }
  }

  measure: cpa_pop_change {
    group_label: "Metrics"
    label: "% Δ Vs Previous Period"
    type: number
    sql: (${cpa_current_period} - ${cpa_previous_period})
         / NULLIF(${cpa_previous_period}, 0) ;;
    value_format_name: percent_1
  }

  measure: total_clicks {
    group_label: "Metrics"
    label: "Clicks"
    description: "Total clicks."
    type: sum
    sql: ${clicks} ;;
    value_format: "[>=1000000]0.0,,\"M\";[>=1000]0.0,\"K\";#,##0"
    drill_fields: [performance_drill*]
  }

  measure: total_cost {
    group_label: "Metrics"
    label: "Cost"
    description: "Total media spend."
    type: sum
    sql: ${cost} ;;
    value_format: "[>=1000000]$0.0,,\"M\";[>=1000]$0.0,\"K\";$#,##0"
    drill_fields: [performance_drill*]
  }

  measure: total_conversions_measure {
    group_label: "Metrics"
    label: "Conversions"
    description: "Total conversions (click-through + view-through). Mixes conversion definitions across publishers – filter Conversion Type or Publisher for cross-channel comparisons."
    type: sum
    sql: ${total_conversions} ;;
    value_format: "[>=1000000]0.0,,\"M\";[>=1000]0.0,\"K\";#,##0"
    drill_fields: [performance_drill*]
  }

  measure: total_click_through_conversions {
    group_label: "Metrics"
    label: "Click-Through Conversions"
    description: "Conversions attributed to a click. Mixes conversion definitions across publishers – filter Conversion Type or Publisher for cross-channel comparisons."
    type: sum
    sql: ${click_through_conversions} ;;
    value_format: "[>=1000000]0.0,,\"M\";[>=1000]0.0,\"K\";#,##0"
  }

  measure: total_view_through_conversions {
    group_label: "Metrics"
    label: "View-Through Conversions"
    description: "Conversions attributed to an impression. Mixes conversion definitions across publishers – filter Conversion Type or Publisher for cross-channel comparisons."
    type: sum
    sql: ${view_through_conversions} ;;
    value_format: "[>=1000000]0.0,,\"M\";[>=1000]0.0,\"K\";#,##0"
  }

  measure: total_revenue {
    group_label: "Metrics"
    label: "Revenue"
    description: "Total revenue attributed to the campaigns."
    type: sum
    sql: ${revenue} ;;
    value_format: "[>=1000000]$0.0,,\"M\";[>=1000]$0.0,\"K\";$#,##0"
  }

  measure: total_conversions_filtered {
    group_label: "Metrics"
    label: "Conversions"
    description: "Total conversions, restricted to the selected Conversion Type. With no Conversion Type selected it mixes conversion definitions across publishers – filter Conversion Type or Publisher for cross-channel comparisons."
    type: sum
    sql: ${total_conversions} ;;
    filters: [conversion_type_matches_filter: "yes"]
    value_format: "[>=1000000]0.0,,\"M\";[>=1000]0.0,\"K\";#,##0"
  }

  measure: total_revenue_filtered {
    group_label: "Metrics"
    label: "Revenue"
    description: "Total revenue, restricted to the selected Conversion Type."
    type: sum
    sql: ${revenue} ;;
    filters: [conversion_type_matches_filter: "yes"]
    value_format: "[>=1000000]$0.0,,\"M\";[>=1000]$0.0,\"K\";$#,##0"
  }

  measure: total_budget {
    group_label: "Metrics"
    label: "Budget"
    description: "Total booked budget for the budget line items in scope."
    type: sum
    sql: ${budget} ;;
    value_format: "[>=1000000]$0.0,,\"M\";[>=1000]$0.0,\"K\";$#,##0"
  }

  measure: total_available_impressions {
    group_label: "Metrics"
    label: "Available Impressions"
    description: "Impressions that were available to win in the auction. Search publishers only (Google Ads, Microsoft Ads)."
    type: sum
    sql: ${available_impressions} ;;
    value_format: "[>=1000000]0.0,,\"M\";[>=1000]0.0,\"K\";#,##0"
  }

  measure: total_available_clicks {
    group_label: "Metrics"
    label: "Available Clicks"
    description: "Clicks that were available to win in the auction. Search publishers only (Google Ads, Microsoft Ads)."
    type: sum
    sql: ${available_clicks} ;;
    value_format: "[>=1000000]0.0,,\"M\";[>=1000]0.0,\"K\";#,##0"
  }
  # Impressions and clicks of the search publishers only. The impression-share
  # helpers (Available_*, Search_Impressions_Lost_to_*) exist only for Google Ads
  # and Microsoft Ads, so every share divides these, not the all-publisher totals.
  measure: search_impressions {
    hidden: yes
    type: sum
    sql: ${impressions} ;;
    filters: [media_channel: "Paid Search"]
  }
  measure: search_clicks {
    hidden: yes
    type: sum
    sql: ${clicks} ;;
    filters: [media_channel: "Paid Search"]
  }
  measure: search_impressions_static_metrics {
    hidden: yes
    type: sum
    sql: ${impressions} ;;
    filters: [conversion_type: "Static Metrics", media_channel: "Paid Search"]
  }


  measure: total_search_lost_is_rank {
    group_label: "Metrics"
    label: "Search Lost IS (Rank)"
    description: "Search impression share lost because of Ad Rank. Search publishers only (Google Ads, Microsoft Ads)."
    type: sum
    sql: ${search_impressions_lost_to_rank} ;;
    value_format: "[>=1000000]0.0,,\"M\";[>=1000]0.0,\"K\";#,##0"
  }

  measure: total_search_lost_is_budget {
    group_label: "Metrics"
    label: "Search Lost IS (Budget)"
    description: "Search impression share lost because of budget. Search publishers only (Google Ads, Microsoft Ads)."
    type: sum
    sql: ${search_impressions_lost_to_budget} ;;
    value_format: "[>=1000000]0.0,,\"M\";[>=1000]0.0,\"K\";#,##0"
  }

  measure: total_available_impressions_static_metrics {
    group_label: "Metrics"
    label: "Available Impressions (Static Metrics)"
    description: "Available impressions (Static Metrics level only). Search publishers only (Google Ads, Microsoft Ads)."
    type: sum
    sql: ${available_impressions} ;;
    filters: [conversion_type: "Static Metrics"]
    value_format: "[>=1000000]0.0,,\"M\";[>=1000]0.0,\"K\";#,##0"
  }

  measure: total_impressions_static_metrics {
    group_label: "Metrics"
    label: "Impressions (Static Metrics)"
    description: "Total impressions (Static Metrics level only)."
    type: sum
    sql: ${impressions} ;;
    filters: [conversion_type: "Static Metrics"]
    value_format: "[>=1000000]0.0,,\"M\";[>=1000]0.0,\"K\";#,##0"
  }

  measure: total_search_lost_is_rank_static_metrics {
    group_label: "Metrics"
    label: "Search Lost IS (Rank) - Static Metrics"
    description: "Search impression share lost because of Ad Rank (Static Metrics level only). Search publishers only (Google Ads, Microsoft Ads)."
    type: sum
    sql: ${search_impressions_lost_to_rank} ;;
    filters: [conversion_type: "Static Metrics"]
    value_format: "[>=1000000]0.0,,\"M\";[>=1000]0.0,\"K\";#,##0"
  }

  measure: total_search_lost_is_rank_avg_static_metrics {
    group_label: "Metrics"
    label: "Search Lost IS (Rank) Avg - Static Metrics"
    description: "Average search impressions lost because of Ad Rank (Static Metrics level only). Search publishers only (Google Ads, Microsoft Ads)."
    type: average
    sql: ${search_impressions_lost_to_rank} ;;
    filters: [conversion_type: "Static Metrics"]
    value_format: "[>=1000000]0.0,,\"M\";[>=1000]0.0,\"K\";#,##0"
  }

  measure: total_search_lost_is_budget_static_metrics {
    group_label: "Metrics"
    label: "Search Lost IS (Budget) - Static Metrics"
    description: "Search impression share lost because of budget (Static Metrics level only). Search publishers only (Google Ads, Microsoft Ads)."
    type: sum
    sql: ${search_impressions_lost_to_budget} ;;
    filters: [conversion_type: "Static Metrics"]
    value_format: "[>=1000000]0.0,,\"M\";[>=1000]0.0,\"K\";#,##0"
  }

  measure: impression_share_static_metrics {
    group_label: "Metrics"
    label: "Impression Share (Static Metrics)"
    description: "Impressions / Available Impressions (Static Metrics level only). Search publishers only (Google Ads, Microsoft Ads)."
    type: number
    sql: ${search_impressions_static_metrics} / NULLIF(${total_available_impressions_static_metrics}, 0) ;;
    value_format_name: percent_1
  }

  measure: impression_share_avg_static_metrics {
    group_label: "Metrics"
    label: "Impression Share Avg (Static Metrics)"
    description: "Average impression share at row level (Static Metrics level only). Search publishers only (Google Ads, Microsoft Ads)."
    type: average
    sql: ${impression_share_row} ;;
    filters: [conversion_type: "Static Metrics"]
    value_format_name: percent_1
  }

  measure: search_lost_is_rank_pct_static_metrics {
    group_label: "Metrics"
    label: "Search Lost IS (Rank %) - Static Metrics"
    description: "Search impression share lost because of Ad Rank / Available Impressions (Static Metrics level only). Search publishers only (Google Ads, Microsoft Ads)."
    type: number
    sql: ${total_search_lost_is_rank_avg_static_metrics} / NULLIF(${total_available_impressions_static_metrics}, 0) ;;
    value_format_name: percent_1
  }

  measure: search_lost_is_budget_pct_static_metrics {
    group_label: "Metrics"
    label: "Search Lost IS (Budget %) - Static Metrics"
    description: "Search impression share lost because of budget / Available Impressions (Static Metrics level only) — ratio of sums (SUM(lost)/SUM(available)), not average-of-ratios. Search publishers only (Google Ads, Microsoft Ads)."
    type: number
    sql: ${total_search_lost_is_budget_static_metrics} / NULLIF(${total_available_impressions_static_metrics}, 0) ;;
    value_format_name: percent_1
  }

  # ===========================================================================
  # search_dashboard_v2 — "this month" / "last month" base measures for the
  # scorecard delta toggle. Same MAX(date)/DATE_TRUNC('month', ...) pattern
  # already proven in the Dump Tables scorecards (impressions_this_month,
  # cost_this_month, etc. above) — reused verbatim, not reinvented.
  # cost_this_month/last_month, clicks_this_month/last_month,
  # impressions_this_month/last_month and conversions_this_month/last_month
  # already exist above and are reused as-is; only the missing base pairs are
  # added here.
  # ===========================================================================

  measure: revenue_this_month {
    hidden: yes
    type: sum
    sql: CASE WHEN DATE_TRUNC('month', ${date_raw}::DATE) = DATE_TRUNC('month', ${max_date_in_data}::DATE)
         THEN ${revenue} END ;;
  }

  measure: revenue_last_month {
    hidden: yes
    type: sum
    sql: CASE WHEN DATE_TRUNC('month', ${date_raw}::DATE) = DATE_TRUNC('month', DATEADD(month, -1, ${max_date_in_data}::DATE))
         THEN ${revenue} END ;;
  }

  measure: available_impressions_this_month {
    hidden: yes
    type: sum
    sql: CASE WHEN DATE_TRUNC('month', ${date_raw}::DATE) = DATE_TRUNC('month', ${max_date_in_data}::DATE)
         THEN ${available_impressions} END ;;
  }

  measure: available_impressions_last_month {
    hidden: yes
    type: sum
    sql: CASE WHEN DATE_TRUNC('month', ${date_raw}::DATE) = DATE_TRUNC('month', DATEADD(month, -1, ${max_date_in_data}::DATE))
         THEN ${available_impressions} END ;;
  }

  measure: available_clicks_this_month {
    hidden: yes
    type: sum
    sql: CASE WHEN DATE_TRUNC('month', ${date_raw}::DATE) = DATE_TRUNC('month', ${max_date_in_data}::DATE)
         THEN ${available_clicks} END ;;
  }

  measure: available_clicks_last_month {
    hidden: yes
    type: sum
    sql: CASE WHEN DATE_TRUNC('month', ${date_raw}::DATE) = DATE_TRUNC('month', DATEADD(month, -1, ${max_date_in_data}::DATE))
         THEN ${available_clicks} END ;;
  }

  measure: search_lost_is_rank_this_month_static_metrics {
    hidden: yes
    type: sum
    sql: CASE WHEN DATE_TRUNC('month', ${date_raw}::DATE) = DATE_TRUNC('month', ${max_date_in_data}::DATE)
         THEN ${search_impressions_lost_to_rank} END ;;
    filters: [conversion_type: "Static Metrics"]
  }

  measure: search_lost_is_rank_last_month_static_metrics {
    hidden: yes
    type: sum
    sql: CASE WHEN DATE_TRUNC('month', ${date_raw}::DATE) = DATE_TRUNC('month', DATEADD(month, -1, ${max_date_in_data}::DATE))
         THEN ${search_impressions_lost_to_rank} END ;;
    filters: [conversion_type: "Static Metrics"]
  }

  measure: search_lost_is_budget_this_month_static_metrics {
    hidden: yes
    type: sum
    sql: CASE WHEN DATE_TRUNC('month', ${date_raw}::DATE) = DATE_TRUNC('month', ${max_date_in_data}::DATE)
         THEN ${search_impressions_lost_to_budget} END ;;
    filters: [conversion_type: "Static Metrics"]
  }

  measure: search_lost_is_budget_last_month_static_metrics {
    hidden: yes
    type: sum
    sql: CASE WHEN DATE_TRUNC('month', ${date_raw}::DATE) = DATE_TRUNC('month', DATEADD(month, -1, ${max_date_in_data}::DATE))
         THEN ${search_impressions_lost_to_budget} END ;;
    filters: [conversion_type: "Static Metrics"]
  }

  measure: available_impressions_this_month_static_metrics {
    hidden: yes
    type: sum
    sql: CASE WHEN DATE_TRUNC('month', ${date_raw}::DATE) = DATE_TRUNC('month', ${max_date_in_data}::DATE)
         THEN ${available_impressions} END ;;
    filters: [conversion_type: "Static Metrics"]
  }

  measure: available_impressions_last_month_static_metrics {
    hidden: yes
    type: sum
    sql: CASE WHEN DATE_TRUNC('month', ${date_raw}::DATE) = DATE_TRUNC('month', DATEADD(month, -1, ${max_date_in_data}::DATE))
         THEN ${available_impressions} END ;;
    filters: [conversion_type: "Static Metrics"]
  }

  measure: value_per_conversion {
    group_label: "Metrics"
    label: "Value / Conv."
    description: "Revenue / Conversions."
    type: number
    sql: ${total_revenue} / NULLIF(${total_conversions_measure}, 0) ;;
    value_format_name: usd
  }

  measure: conversion_type_count {
    group_label: "Metrics"
    label: "Conv. Type"
    description: "Number of distinct conversion types present in the selection."
    type: count_distinct
    sql: ${conversion_type} ;;
    value_format: "[>=1000000]0.0,,\"M\";[>=1000]0.0,\"K\";#,##0"
  }

  # --- Calculated metrics ----------------------------------------------------

  measure: ctr {
    group_label: "Metrics"
    label: "CTR"
    description: "Clicks / Impressions."
    type: number
    sql: ${total_clicks} / NULLIF(${total_impressions}, 0) ;;
    value_format_name: percent_2
  }

  measure: cpc {
    group_label: "Metrics"
    label: "CPC"
    description: "Cost / Clicks."
    type: number
    sql: ${total_cost} / NULLIF(${total_clicks}, 0) ;;
    value_format: "[>=1000000]$0.0,,\"M\";[>=1000]$0.0,\"K\";$#,##0"
  }

  measure: cpm {
    group_label: "Metrics"
    label: "CPM"
    description: "Cost per thousand impressions."
    type: number
    sql: 1000 * ${total_cost} / NULLIF(${total_impressions}, 0) ;;
    value_format: "[>=1000000]$0.0,,\"M\";[>=1000]$0.0,\"K\";$#,##0"
  }

  measure: cpa {
    group_label: "Metrics"
    label: "CPA"
    description: "Cost / Conversions."
    type: number
    sql: ${total_cost} / NULLIF(${total_conversions_measure}, 0) ;;
    value_format: "[>=1000000]$0.0,,\"M\";[>=1000]$0.0,\"K\";$#,##0"
  }

  measure: conversion_rate {
    group_label: "Metrics"
    label: "Conversion Rate"
    description: "Conversions / Clicks."
    type: number
    sql: ${total_conversions_measure} / NULLIF(${total_clicks}, 0) ;;
    value_format_name: percent_2
  }

  measure: roas {
    group_label: "Metrics"
    label: "ROAS"
    description: "Revenue / Cost."
    type: number
    sql: ${total_revenue} / NULLIF(${total_cost}, 0) ;;
    value_format_name: decimal_2
  }

  measure: cpa_filtered {
    group_label: "Metrics"
    label: "CPA"
    description: "Cost / Conversions, restricted to the selected Conversion Type."
    type: number
    sql: ${total_cost} / NULLIF(${total_conversions_filtered}, 0) ;;
    value_format: "[>=1000000]$0.0,,\"M\";[>=1000]$0.0,\"K\";$#,##0"
  }

  measure: conversion_rate_filtered {
    group_label: "Metrics"
    label: "Conversion Rate"
    description: "Conversions / Clicks, restricted to the selected Conversion Type."
    type: number
    sql: ${total_conversions_filtered} / NULLIF(${total_clicks}, 0) ;;
    value_format_name: percent_2
  }

  measure: roas_filtered {
    group_label: "Metrics"
    label: "ROAS"
    description: "Revenue / Cost, restricted to the selected Conversion Type."
    type: number
    sql: ${total_revenue_filtered} / NULLIF(${total_cost}, 0) ;;
    value_format_name: decimal_2
  }

  measure: impression_share {
    group_label: "Metrics"
    label: "Impression Share"
    description: "Impressions / Available Impressions. Search publishers only (Google Ads, Microsoft Ads). The numerator counts every publisher's impressions, so filter Media Channel = Paid Search (or Publisher) whenever social or programmatic rows are in scope."
    type: number
    sql: ${total_impressions} / NULLIF(${total_available_impressions}, 0) ;;
    value_format_name: percent_1
  }

  measure: click_share {
    group_label: "Metrics"
    label: "Click Share"
    description: "Clicks / Available Clicks. Search publishers only (Google Ads, Microsoft Ads)."
    type: number
    sql: ${search_clicks} / NULLIF(${total_available_clicks}, 0) ;;
    value_format_name: percent_1
  }

  measure: budget_utilization {
    group_label: "Metrics"
    label: "Budget Utilization"
    description: "Cost / Budget."
    type: number
    sql: ${total_cost} / NULLIF(${total_budget}, 0) ;;
    value_format_name: percent_1
  }

  set: performance_drill {
    fields: [
      date_date,
      account,
      campaign,
      ad_group,
      keyword,
      total_impressions,
      total_clicks,
      total_cost,
      total_conversions_measure,
      ctr,
      cpc,
      conversion_rate
    ]
  }

  # ===========================================================================
  # "Select Date Granularity" dropdown
  # ===========================================================================

  parameter: date_granularity {
    group_label: "Dashboard Controls"
    label: "Select Date Granularity"
    description: "Drives the X axis of the trended charts."
    type: string
    default_value: "day"
    allowed_value: { label: "Day"     value: "day" }
    allowed_value: { label: "Week"    value: "week" }
    allowed_value: { label: "Month"   value: "month" }
    allowed_value: { label: "Quarter" value: "quarter" }
    allowed_value: { label: "Year"    value: "year" }
  }

  dimension: dynamic_date {
    group_label: "Dashboard Controls"
    label: "Date"
    label_from_parameter: date_granularity
    description: "Date bucketed at the granularity chosen in 'Select Date Granularity'."
    type: string
    sql:
      {% if date_granularity._parameter_value == "'day'" %}
        ${date_date}
      {% elsif date_granularity._parameter_value == "'week'" %}
        ${date_week}
      {% elsif date_granularity._parameter_value == "'month'" %}
        ${date_month}
      {% elsif date_granularity._parameter_value == "'quarter'" %}
        ${date_quarter}
      {% else %}
        TO_CHAR(${date_year})
      {% endif %} ;;
  }

  # ===========================================================================
  # "Segment 1 vs Segment 2" dimension pickers
  # ===========================================================================

  parameter: breakdown_1_selector {
    group_label: "Dashboard Controls"
    label: "Breakdown 1"
    description: "Dimension used for the rows of the 'vs' charts."
    type: string
    default_value: "brandNonBrand"
    allowed_value: { label: "Segment 1"        value: "segment1" }
    allowed_value: { label: "Segment 2"        value: "segment2" }
    allowed_value: { label: "Segment 3"        value: "segment3" }
    allowed_value: { label: "Brand / Non-Brand" value: "brandNonBrand" }
    allowed_value: { label: "Account"          value: "account" }
    allowed_value: { label: "Campaign"         value: "campaign" }
    allowed_value: { label: "Ad Group"         value: "adGroup" }
    allowed_value: { label: "Keyword"          value: "keyword" }
    allowed_value: { label: "Search Term"      value: "searchTerm" }
    allowed_value: { label: "Channel"          value: "channel" }
    allowed_value: { label: "Device"           value: "device" }
    allowed_value: { label: "Conversion Type"  value: "conversionType" }
    allowed_value: { label: "Budget Line Item" value: "budgetLineItem" }
    allowed_value: { label: "Match Type"       value: "matchType" }
  }

  parameter: breakdown_2_selector {
    group_label: "Dashboard Controls"
    label: "Breakdown 2"
    description: "Dimension used for the series of the 'vs' charts."
    type: string
    default_value: "campaign"
    allowed_value: { label: "Segment 1"        value: "segment1" }
    allowed_value: { label: "Segment 2"        value: "segment2" }
    allowed_value: { label: "Segment 3"        value: "segment3" }
    allowed_value: { label: "Brand / Non-Brand" value: "brandNonBrand" }
    allowed_value: { label: "Account"          value: "account" }
    allowed_value: { label: "Campaign"         value: "campaign" }
    allowed_value: { label: "Ad Group"         value: "adGroup" }
    allowed_value: { label: "Keyword"          value: "keyword" }
    allowed_value: { label: "Search Term"      value: "searchTerm" }
    allowed_value: { label: "Channel"          value: "channel" }
    allowed_value: { label: "Device"           value: "device" }
    allowed_value: { label: "Conversion Type"  value: "conversionType" }
    allowed_value: { label: "Budget Line Item" value: "budgetLineItem" }
    allowed_value: { label: "Match Type"       value: "matchType" }
  }

  parameter: breakdown_dimension_overtime_selector {
    group_label: "Dashboard Controls"
    label: "Breakdown Dimension"
    description: "Dimension for 'Breakdown Over Time' chart (independent from Breakdown 1)."
    type: string
    default_value: "brandNonBrand"
    allowed_value: { label: "Segment 1"        value: "segment1" }
    allowed_value: { label: "Segment 2"        value: "segment2" }
    allowed_value: { label: "Segment 3"        value: "segment3" }
    allowed_value: { label: "Brand / Non-Brand" value: "brandNonBrand" }
    allowed_value: { label: "Account"          value: "account" }
    allowed_value: { label: "Campaign"         value: "campaign" }
    allowed_value: { label: "Ad Group"         value: "adGroup" }
    allowed_value: { label: "Keyword"          value: "keyword" }
    allowed_value: { label: "Search Term"      value: "searchTerm" }
    allowed_value: { label: "Channel"          value: "channel" }
    allowed_value: { label: "Device"           value: "device" }
    allowed_value: { label: "Conversion Type"  value: "conversionType" }
    allowed_value: { label: "Budget Line Item" value: "budgetLineItem" }
    allowed_value: { label: "Match Type"       value: "matchType" }
  }

  parameter: traffic_clicks_metric_selector {
    group_label: "Dashboard Controls"
    label: "Clicks Metric"
    description: "Metric for 'Clicks by campaign' chart (independent from Traffic Breakdown)."
    type: string
    default_value: "totalClicks"
    allowed_value: { label: "Impressions" value: "totalImpressions" }
    allowed_value: { label: "Clicks"      value: "totalClicks" }
    allowed_value: { label: "Cost"        value: "totalCost" }
    allowed_value: { label: "CTR"         value: "ctr" }
    allowed_value: { label: "CPC"         value: "cpc" }
    allowed_value: { label: "CPA"         value: "cpa" }
    allowed_value: { label: "Conversion Rate" value: "conversionRate" }
    allowed_value: { label: "ROAS"        value: "roas" }
  }

  parameter: traffic_by_campaign_dimension_selector {
    group_label: "Dashboard Controls"
    label: "Campaign Dimension"
    description: "Dimension for 'Clicks by campaign' chart grouping (independent from Traffic Breakdown 1)."
    type: string
    default_value: "campaign"
    allowed_value: { label: "Segment 1"        value: "segment1" }
    allowed_value: { label: "Segment 2"        value: "segment2" }
    allowed_value: { label: "Segment 3"        value: "segment3" }
    allowed_value: { label: "Brand / Non-Brand" value: "brandNonBrand" }
    allowed_value: { label: "Account"          value: "account" }
    allowed_value: { label: "Campaign"         value: "campaign" }
    allowed_value: { label: "Ad Group"         value: "adGroup" }
    allowed_value: { label: "Keyword"          value: "keyword" }
    allowed_value: { label: "Search Term"      value: "searchTerm" }
    allowed_value: { label: "Channel"          value: "channel" }
    allowed_value: { label: "Device"           value: "device" }
    allowed_value: { label: "Conversion Type"  value: "conversionType" }
    allowed_value: { label: "Budget Line Item" value: "budgetLineItem" }
    allowed_value: { label: "Match Type"       value: "matchType" }
  }

  parameter: traffic_trend_breakdown_1_selector {
    group_label: "Dashboard Controls"
    label: "Trend Breakdown 1"
    description: "Breakdown 1 for 'Clicks & CTR over time' chart (independent from Traffic Breakdown 1)."
    type: string
    default_value: "brandNonBrand"
    allowed_value: { label: "Segment 1"        value: "segment1" }
    allowed_value: { label: "Segment 2"        value: "segment2" }
    allowed_value: { label: "Segment 3"        value: "segment3" }
    allowed_value: { label: "Brand / Non-Brand" value: "brandNonBrand" }
    allowed_value: { label: "Account"          value: "account" }
    allowed_value: { label: "Campaign"         value: "campaign" }
    allowed_value: { label: "Ad Group"         value: "adGroup" }
    allowed_value: { label: "Keyword"          value: "keyword" }
    allowed_value: { label: "Search Term"      value: "searchTerm" }
    allowed_value: { label: "Channel"          value: "channel" }
    allowed_value: { label: "Device"           value: "device" }
    allowed_value: { label: "Conversion Type"  value: "conversionType" }
    allowed_value: { label: "Budget Line Item" value: "budgetLineItem" }
    allowed_value: { label: "Match Type"       value: "matchType" }
  }

  parameter: traffic_trend_breakdown_2_selector {
    group_label: "Dashboard Controls"
    label: "Trend Breakdown 2"
    description: "Breakdown 2 for 'Clicks & CTR over time' chart (independent from Traffic Breakdown 2)."
    type: string
    default_value: "campaign"
    allowed_value: { label: "Segment 1"        value: "segment1" }
    allowed_value: { label: "Segment 2"        value: "segment2" }
    allowed_value: { label: "Segment 3"        value: "segment3" }
    allowed_value: { label: "Brand / Non-Brand" value: "brandNonBrand" }
    allowed_value: { label: "Account"          value: "account" }
    allowed_value: { label: "Campaign"         value: "campaign" }
    allowed_value: { label: "Ad Group"         value: "adGroup" }
    allowed_value: { label: "Keyword"          value: "keyword" }
    allowed_value: { label: "Search Term"      value: "searchTerm" }
    allowed_value: { label: "Channel"          value: "channel" }
    allowed_value: { label: "Device"           value: "device" }
    allowed_value: { label: "Conversion Type"  value: "conversionType" }
    allowed_value: { label: "Budget Line Item" value: "budgetLineItem" }
    allowed_value: { label: "Match Type"       value: "matchType" }
  }

  parameter: traffic_trend_metric_2_selector {
    group_label: "Dashboard Controls"
    label: "Trend 2Nd Metric"
    description: "2nd metric for 'Clicks & CTR over time' chart (selectable, Clicks is fixed)."
    type: string
    default_value: "ctr"
    allowed_value: { label: "Impressions"      value: "impressions" }
    allowed_value: { label: "Cost"             value: "cost" }
    allowed_value: { label: "Conversions"      value: "conversions" }
    allowed_value: { label: "Revenue"          value: "revenue" }
    allowed_value: { label: "CTR"              value: "ctr" }
    allowed_value: { label: "CPC"              value: "cpc" }
    allowed_value: { label: "CPM"              value: "cpm" }
    allowed_value: { label: "CPA"              value: "cpa" }
    allowed_value: { label: "Conversion Rate"  value: "convRate" }
    allowed_value: { label: "ROAS"             value: "roas" }
  }

  parameter: traffic_breakdown_1_selector {
    group_label: "Dashboard Controls"
    label: "Rows Dimension"
    description: "Dimension used for the rows of the 'Clicks — Breakdown 1 vs Breakdown 2' chart (independent from the generic Breakdown 1)."
    type: string
    default_value: "brandNonBrand"
    allowed_value: { label: "Segment 1"        value: "segment1" }
    allowed_value: { label: "Segment 2"        value: "segment2" }
    allowed_value: { label: "Segment 3"        value: "segment3" }
    allowed_value: { label: "Brand / Non-Brand" value: "brandNonBrand" }
    allowed_value: { label: "Account"          value: "account" }
    allowed_value: { label: "Campaign"         value: "campaign" }
    allowed_value: { label: "Ad Group"         value: "adGroup" }
    allowed_value: { label: "Keyword"          value: "keyword" }
    allowed_value: { label: "Search Term"      value: "searchTerm" }
    allowed_value: { label: "Channel"          value: "channel" }
    allowed_value: { label: "Device"           value: "device" }
    allowed_value: { label: "Conversion Type"  value: "conversionType" }
    allowed_value: { label: "Budget Line Item" value: "budgetLineItem" }
    allowed_value: { label: "Match Type"       value: "matchType" }
  }

  parameter: traffic_breakdown_2_selector {
    group_label: "Dashboard Controls"
    label: "Color Dimension"
    description: "Dimension used for the series of the 'Clicks — Breakdown 1 vs Breakdown 2' chart (independent from the generic Breakdown 2)."
    type: string
    default_value: "campaign"
    allowed_value: { label: "Segment 1"        value: "segment1" }
    allowed_value: { label: "Segment 2"        value: "segment2" }
    allowed_value: { label: "Segment 3"        value: "segment3" }
    allowed_value: { label: "Brand / Non-Brand" value: "brandNonBrand" }
    allowed_value: { label: "Account"          value: "account" }
    allowed_value: { label: "Campaign"         value: "campaign" }
    allowed_value: { label: "Ad Group"         value: "adGroup" }
    allowed_value: { label: "Keyword"          value: "keyword" }
    allowed_value: { label: "Search Term"      value: "searchTerm" }
    allowed_value: { label: "Channel"          value: "channel" }
    allowed_value: { label: "Device"           value: "device" }
    allowed_value: { label: "Conversion Type"  value: "conversionType" }
    allowed_value: { label: "Budget Line Item" value: "budgetLineItem" }
    allowed_value: { label: "Match Type"       value: "matchType" }
  }

  dimension: breakdown_1 {
    group_label: "Dashboard Controls"
    label: "Breakdown 1"
    label_from_parameter: breakdown_1_selector
    description: "Dimension selected in the 'Breakdown 1' dropdown."
    type: string
    sql:
      {% if breakdown_1_selector._parameter_value == "'segment1'" %} ${segment_1}
      {% elsif breakdown_1_selector._parameter_value == "'segment2'" %} ${segment_2}
      {% elsif breakdown_1_selector._parameter_value == "'segment3'" %} ${segment_3}
      {% elsif breakdown_1_selector._parameter_value == "'account'" %} ${account}
      {% elsif breakdown_1_selector._parameter_value == "'campaign'" %} ${campaign}
      {% elsif breakdown_1_selector._parameter_value == "'adGroup'" %} ${ad_group}
      {% elsif breakdown_1_selector._parameter_value == "'keyword'" %} ${keyword}
      {% elsif breakdown_1_selector._parameter_value == "'searchTerm'" %} ${search_term}
      {% elsif breakdown_1_selector._parameter_value == "'channel'" %} ${channel}
      {% elsif breakdown_1_selector._parameter_value == "'device'" %} ${device}
      {% elsif breakdown_1_selector._parameter_value == "'conversionType'" %} ${conversion_type}
      {% elsif breakdown_1_selector._parameter_value == "'budgetLineItem'" %} ${budget_line_item}
      {% elsif breakdown_1_selector._parameter_value == "'matchType'" %} ${keyword_match_type}
      {% else %} ${brand_non_brand}
      {% endif %} ;;
  }

  # ===========================================================================
  # Dump Tables — Dimension / Metric selectors
  # ===========================================================================

  parameter: dump_dimension_selector {
    group_label: "Dashboard Controls"
    label: "Dimension"
    description: "Dimension used to group the 'Campaign dump' table (independent from Breakdown 1)."
    type: string
    default_value: "campaign"
    allowed_value: { label: "Segment 1"        value: "segment1" }
    allowed_value: { label: "Segment 2"        value: "segment2" }
    allowed_value: { label: "Segment 3"        value: "segment3" }
    allowed_value: { label: "Brand / Non-Brand" value: "brandNonBrand" }
    allowed_value: { label: "Account"          value: "account" }
    allowed_value: { label: "Campaign"         value: "campaign" }
    allowed_value: { label: "Ad Group"         value: "adGroup" }
    allowed_value: { label: "Keyword"          value: "keyword" }
    allowed_value: { label: "Search Term"      value: "searchTerm" }
    allowed_value: { label: "Channel"          value: "channel" }
    allowed_value: { label: "Device"           value: "device" }
    allowed_value: { label: "Conversion Type"  value: "conversionType" }
    allowed_value: { label: "Budget Line Item" value: "budgetLineItem" }
    allowed_value: { label: "Match Type"       value: "matchType" }
  }

  dimension: dump_selected_dimension {
    group_label: "Dashboard Controls"
    label: "Dimension"
    label_from_parameter: dump_dimension_selector
    description: "Dimension selected in the 'Dimension' dropdown for 'Campaign dump'."
    type: string
    sql:
      {% if dump_dimension_selector._parameter_value == "'segment1'" %} ${segment_1}
      {% elsif dump_dimension_selector._parameter_value == "'segment2'" %} ${segment_2}
      {% elsif dump_dimension_selector._parameter_value == "'segment3'" %} ${segment_3}
      {% elsif dump_dimension_selector._parameter_value == "'account'" %} ${account}
      {% elsif dump_dimension_selector._parameter_value == "'campaign'" %} ${campaign}
      {% elsif dump_dimension_selector._parameter_value == "'adGroup'" %} ${ad_group}
      {% elsif dump_dimension_selector._parameter_value == "'keyword'" %} ${keyword}
      {% elsif dump_dimension_selector._parameter_value == "'searchTerm'" %} ${search_term}
      {% elsif dump_dimension_selector._parameter_value == "'channel'" %} ${channel}
      {% elsif dump_dimension_selector._parameter_value == "'device'" %} ${device}
      {% elsif dump_dimension_selector._parameter_value == "'conversionType'" %} ${conversion_type}
      {% elsif dump_dimension_selector._parameter_value == "'budgetLineItem'" %} ${budget_line_item}
      {% elsif dump_dimension_selector._parameter_value == "'matchType'" %} ${keyword_match_type}
      {% else %} ${brand_non_brand}
      {% endif %} ;;
  }

  dimension: breakdown_2 {
    group_label: "Dashboard Controls"
    label: "Breakdown 2"
    label_from_parameter: breakdown_2_selector
    description: "Dimension selected in the 'Breakdown 2' dropdown."
    type: string
    sql:
      {% if breakdown_2_selector._parameter_value == "'segment1'" %} ${segment_1}
      {% elsif breakdown_2_selector._parameter_value == "'segment2'" %} ${segment_2}
      {% elsif breakdown_2_selector._parameter_value == "'segment3'" %} ${segment_3}
      {% elsif breakdown_2_selector._parameter_value == "'brandNonBrand'" %} ${brand_non_brand}
      {% elsif breakdown_2_selector._parameter_value == "'account'" %} ${account}
      {% elsif breakdown_2_selector._parameter_value == "'adGroup'" %} ${ad_group}
      {% elsif breakdown_2_selector._parameter_value == "'keyword'" %} ${keyword}
      {% elsif breakdown_2_selector._parameter_value == "'searchTerm'" %} ${search_term}
      {% elsif breakdown_2_selector._parameter_value == "'channel'" %} ${channel}
      {% elsif breakdown_2_selector._parameter_value == "'device'" %} ${device}
      {% elsif breakdown_2_selector._parameter_value == "'conversionType'" %} ${conversion_type}
      {% elsif breakdown_2_selector._parameter_value == "'budgetLineItem'" %} ${budget_line_item}
      {% elsif breakdown_2_selector._parameter_value == "'matchType'" %} ${keyword_match_type}
      {% else %} ${campaign}
      {% endif %} ;;
  }

  dimension: breakdown_dimension_overtime {
    group_label: "Dashboard Controls"
    label: "Breakdown Dimension"
    label_from_parameter: breakdown_dimension_overtime_selector
    description: "Dimension selected for 'Breakdown Over Time' chart (independent from Breakdown 1)."
    type: string
    sql:
      {% if breakdown_dimension_overtime_selector._parameter_value == "'segment1'" %} ${segment_1}
      {% elsif breakdown_dimension_overtime_selector._parameter_value == "'segment2'" %} ${segment_2}
      {% elsif breakdown_dimension_overtime_selector._parameter_value == "'segment3'" %} ${segment_3}
      {% elsif breakdown_dimension_overtime_selector._parameter_value == "'brandNonBrand'" %} ${brand_non_brand}
      {% elsif breakdown_dimension_overtime_selector._parameter_value == "'account'" %} ${account}
      {% elsif breakdown_dimension_overtime_selector._parameter_value == "'campaign'" %} ${campaign}
      {% elsif breakdown_dimension_overtime_selector._parameter_value == "'adGroup'" %} ${ad_group}
      {% elsif breakdown_dimension_overtime_selector._parameter_value == "'keyword'" %} ${keyword}
      {% elsif breakdown_dimension_overtime_selector._parameter_value == "'searchTerm'" %} ${search_term}
      {% elsif breakdown_dimension_overtime_selector._parameter_value == "'channel'" %} ${channel}
      {% elsif breakdown_dimension_overtime_selector._parameter_value == "'device'" %} ${device}
      {% elsif breakdown_dimension_overtime_selector._parameter_value == "'conversionType'" %} ${conversion_type}
      {% elsif breakdown_dimension_overtime_selector._parameter_value == "'budgetLineItem'" %} ${budget_line_item}
      {% elsif breakdown_dimension_overtime_selector._parameter_value == "'matchType'" %} ${keyword_match_type}
      {% else %} ${brand_non_brand}
      {% endif %} ;;
  }

  dimension: traffic_by_campaign_dimension {
    group_label: "Dashboard Controls"
    label: "Campaign Dimension"
    label_from_parameter: traffic_by_campaign_dimension_selector
    description: "Dimension selected for 'Clicks by campaign' chart (independent from Traffic Breakdown 1)."
    type: string
    sql:
      {% if traffic_by_campaign_dimension_selector._parameter_value == "'segment1'" %} ${segment_1}
      {% elsif traffic_by_campaign_dimension_selector._parameter_value == "'segment2'" %} ${segment_2}
      {% elsif traffic_by_campaign_dimension_selector._parameter_value == "'segment3'" %} ${segment_3}
      {% elsif traffic_by_campaign_dimension_selector._parameter_value == "'brandNonBrand'" %} ${brand_non_brand}
      {% elsif traffic_by_campaign_dimension_selector._parameter_value == "'account'" %} ${account}
      {% elsif traffic_by_campaign_dimension_selector._parameter_value == "'campaign'" %} ${campaign}
      {% elsif traffic_by_campaign_dimension_selector._parameter_value == "'adGroup'" %} ${ad_group}
      {% elsif traffic_by_campaign_dimension_selector._parameter_value == "'keyword'" %} ${keyword}
      {% elsif traffic_by_campaign_dimension_selector._parameter_value == "'searchTerm'" %} ${search_term}
      {% elsif traffic_by_campaign_dimension_selector._parameter_value == "'channel'" %} ${channel}
      {% elsif traffic_by_campaign_dimension_selector._parameter_value == "'device'" %} ${device}
      {% elsif traffic_by_campaign_dimension_selector._parameter_value == "'conversionType'" %} ${conversion_type}
      {% elsif traffic_by_campaign_dimension_selector._parameter_value == "'budgetLineItem'" %} ${budget_line_item}
      {% elsif traffic_by_campaign_dimension_selector._parameter_value == "'matchType'" %} ${keyword_match_type}
      {% else %} ${campaign}
      {% endif %} ;;
  }

  dimension: traffic_trend_breakdown_1 {
    group_label: "Dashboard Controls"
    label: "Trend Breakdown 1"
    label_from_parameter: traffic_trend_breakdown_1_selector
    description: "Breakdown 1 dimension for 'Clicks & CTR over time' chart (independent from Traffic Breakdown 1)."
    type: string
    sql:
      {% if traffic_trend_breakdown_1_selector._parameter_value == "'segment1'" %} ${segment_1}
      {% elsif traffic_trend_breakdown_1_selector._parameter_value == "'segment2'" %} ${segment_2}
      {% elsif traffic_trend_breakdown_1_selector._parameter_value == "'segment3'" %} ${segment_3}
      {% elsif traffic_trend_breakdown_1_selector._parameter_value == "'brandNonBrand'" %} ${brand_non_brand}
      {% elsif traffic_trend_breakdown_1_selector._parameter_value == "'account'" %} ${account}
      {% elsif traffic_trend_breakdown_1_selector._parameter_value == "'campaign'" %} ${campaign}
      {% elsif traffic_trend_breakdown_1_selector._parameter_value == "'adGroup'" %} ${ad_group}
      {% elsif traffic_trend_breakdown_1_selector._parameter_value == "'keyword'" %} ${keyword}
      {% elsif traffic_trend_breakdown_1_selector._parameter_value == "'searchTerm'" %} ${search_term}
      {% elsif traffic_trend_breakdown_1_selector._parameter_value == "'channel'" %} ${channel}
      {% elsif traffic_trend_breakdown_1_selector._parameter_value == "'device'" %} ${device}
      {% elsif traffic_trend_breakdown_1_selector._parameter_value == "'conversionType'" %} ${conversion_type}
      {% elsif traffic_trend_breakdown_1_selector._parameter_value == "'budgetLineItem'" %} ${budget_line_item}
      {% elsif traffic_trend_breakdown_1_selector._parameter_value == "'matchType'" %} ${keyword_match_type}
      {% else %} ${brand_non_brand}
      {% endif %} ;;
  }

  dimension: traffic_trend_breakdown_2 {
    group_label: "Dashboard Controls"
    label: "Trend Breakdown 2"
    label_from_parameter: traffic_trend_breakdown_2_selector
    description: "Breakdown 2 dimension for 'Clicks & CTR over time' chart (independent from Traffic Breakdown 2)."
    type: string
    sql:
      {% if traffic_trend_breakdown_2_selector._parameter_value == "'segment1'" %} ${segment_1}
      {% elsif traffic_trend_breakdown_2_selector._parameter_value == "'segment2'" %} ${segment_2}
      {% elsif traffic_trend_breakdown_2_selector._parameter_value == "'segment3'" %} ${segment_3}
      {% elsif traffic_trend_breakdown_2_selector._parameter_value == "'brandNonBrand'" %} ${brand_non_brand}
      {% elsif traffic_trend_breakdown_2_selector._parameter_value == "'account'" %} ${account}
      {% elsif traffic_trend_breakdown_2_selector._parameter_value == "'campaign'" %} ${campaign}
      {% elsif traffic_trend_breakdown_2_selector._parameter_value == "'adGroup'" %} ${ad_group}
      {% elsif traffic_trend_breakdown_2_selector._parameter_value == "'keyword'" %} ${keyword}
      {% elsif traffic_trend_breakdown_2_selector._parameter_value == "'searchTerm'" %} ${search_term}
      {% elsif traffic_trend_breakdown_2_selector._parameter_value == "'channel'" %} ${channel}
      {% elsif traffic_trend_breakdown_2_selector._parameter_value == "'device'" %} ${device}
      {% elsif traffic_trend_breakdown_2_selector._parameter_value == "'conversionType'" %} ${conversion_type}
      {% elsif traffic_trend_breakdown_2_selector._parameter_value == "'budgetLineItem'" %} ${budget_line_item}
      {% elsif traffic_trend_breakdown_2_selector._parameter_value == "'matchType'" %} ${keyword_match_type}
      {% else %} ${campaign}
      {% endif %} ;;
  }

  dimension: traffic_breakdown_1 {
    group_label: "Dashboard Controls"
    label: "Rows Dimension"
    label_from_parameter: traffic_breakdown_1_selector
    description: "Dimension selected in the 'Rows Dimension' dropdown for 'Clicks — Breakdown 1 vs Breakdown 2'."
    type: string
    sql:
      {% if traffic_breakdown_1_selector._parameter_value == "'segment1'" %} ${segment_1}
      {% elsif traffic_breakdown_1_selector._parameter_value == "'segment2'" %} ${segment_2}
      {% elsif traffic_breakdown_1_selector._parameter_value == "'segment3'" %} ${segment_3}
      {% elsif traffic_breakdown_1_selector._parameter_value == "'account'" %} ${account}
      {% elsif traffic_breakdown_1_selector._parameter_value == "'campaign'" %} ${campaign}
      {% elsif traffic_breakdown_1_selector._parameter_value == "'adGroup'" %} ${ad_group}
      {% elsif traffic_breakdown_1_selector._parameter_value == "'keyword'" %} ${keyword}
      {% elsif traffic_breakdown_1_selector._parameter_value == "'searchTerm'" %} ${search_term}
      {% elsif traffic_breakdown_1_selector._parameter_value == "'channel'" %} ${channel}
      {% elsif traffic_breakdown_1_selector._parameter_value == "'device'" %} ${device}
      {% elsif traffic_breakdown_1_selector._parameter_value == "'conversionType'" %} ${conversion_type}
      {% elsif traffic_breakdown_1_selector._parameter_value == "'budgetLineItem'" %} ${budget_line_item}
      {% elsif traffic_breakdown_1_selector._parameter_value == "'matchType'" %} ${keyword_match_type}
      {% else %} ${brand_non_brand}
      {% endif %} ;;
  }

  dimension: traffic_breakdown_2 {
    group_label: "Dashboard Controls"
    label: "Color Dimension"
    label_from_parameter: traffic_breakdown_2_selector
    description: "Dimension selected in the 'Color Dimension' dropdown for 'Clicks — Breakdown 1 vs Breakdown 2'."
    type: string
    sql:
      {% if traffic_breakdown_2_selector._parameter_value == "'segment1'" %} ${segment_1}
      {% elsif traffic_breakdown_2_selector._parameter_value == "'segment2'" %} ${segment_2}
      {% elsif traffic_breakdown_2_selector._parameter_value == "'segment3'" %} ${segment_3}
      {% elsif traffic_breakdown_2_selector._parameter_value == "'brandNonBrand'" %} ${brand_non_brand}
      {% elsif traffic_breakdown_2_selector._parameter_value == "'account'" %} ${account}
      {% elsif traffic_breakdown_2_selector._parameter_value == "'adGroup'" %} ${ad_group}
      {% elsif traffic_breakdown_2_selector._parameter_value == "'keyword'" %} ${keyword}
      {% elsif traffic_breakdown_2_selector._parameter_value == "'searchTerm'" %} ${search_term}
      {% elsif traffic_breakdown_2_selector._parameter_value == "'channel'" %} ${channel}
      {% elsif traffic_breakdown_2_selector._parameter_value == "'device'" %} ${device}
      {% elsif traffic_breakdown_2_selector._parameter_value == "'conversionType'" %} ${conversion_type}
      {% elsif traffic_breakdown_2_selector._parameter_value == "'budgetLineItem'" %} ${budget_line_item}
      {% elsif traffic_breakdown_2_selector._parameter_value == "'matchType'" %} ${keyword_match_type}
      {% else %} ${campaign}
      {% endif %} ;;
  }

  # ===========================================================================
  # "Select 1st / 2nd Metric" dropdowns
  # ===========================================================================

  parameter: metric_1_selector {
    group_label: "Dashboard Controls"
    label: "Select 1St Metric"
    description: "Metric plotted on the primary (left) axis."
    type: string
    default_value: "impressions"
    allowed_value: { label: "Impressions"            value: "impressions" }
    allowed_value: { label: "Clicks"                 value: "clicks" }
    allowed_value: { label: "Cost"                   value: "cost" }
    allowed_value: { label: "Conversions"            value: "conversions" }
    allowed_value: { label: "Revenue"                value: "revenue" }
    allowed_value: { label: "CTR"                    value: "ctr" }
    allowed_value: { label: "CPC"                    value: "cpc" }
    allowed_value: { label: "CPM"                    value: "cpm" }
    allowed_value: { label: "CPA"                    value: "cpa" }
    allowed_value: { label: "Conversion Rate"        value: "convRate" }
    allowed_value: { label: "ROAS"                   value: "roas" }
    allowed_value: { label: "Impression Share"       value: "impressionShare" }
    allowed_value: { label: "Search Lost IS (Rank)"  value: "lostIsRank" }
    allowed_value: { label: "Search Lost IS (Budget)" value: "lostIsBudget" }
  }

  parameter: metric_2_selector {
    group_label: "Dashboard Controls"
    label: "Select 2Nd Metric"
    description: "Metric plotted on the secondary (right) axis."
    type: string
    default_value: "ctr"
    allowed_value: { label: "Impressions"            value: "impressions" }
    allowed_value: { label: "Clicks"                 value: "clicks" }
    allowed_value: { label: "Cost"                   value: "cost" }
    allowed_value: { label: "Conversions"            value: "conversions" }
    allowed_value: { label: "Revenue"                value: "revenue" }
    allowed_value: { label: "CTR"                    value: "ctr" }
    allowed_value: { label: "CPC"                    value: "cpc" }
    allowed_value: { label: "CPM"                    value: "cpm" }
    allowed_value: { label: "CPA"                    value: "cpa" }
    allowed_value: { label: "Conversion Rate"        value: "convRate" }
    allowed_value: { label: "ROAS"                   value: "roas" }
    allowed_value: { label: "Impression Share"       value: "impressionShare" }
    allowed_value: { label: "Search Lost IS (Rank)"  value: "lostIsRank" }
    allowed_value: { label: "Search Lost IS (Budget)" value: "lostIsBudget" }
  }

  measure: metric_1 {
    group_label: "Dashboard Controls"
    label: "Select Metric"
    label_from_parameter: metric_1_selector
    description: "Metric selected in the 'Select 1st Metric' dropdown."
    type: number
    sql:
      {% if metric_1_selector._parameter_value == "'clicks'" %} ${total_clicks}
      {% elsif metric_1_selector._parameter_value == "'cost'" %} ${total_cost}
      {% elsif metric_1_selector._parameter_value == "'conversions'" %} ${total_conversions_measure}
      {% elsif metric_1_selector._parameter_value == "'revenue'" %} ${total_revenue}
      {% elsif metric_1_selector._parameter_value == "'ctr'" %} ${ctr}
      {% elsif metric_1_selector._parameter_value == "'cpc'" %} ${cpc}
      {% elsif metric_1_selector._parameter_value == "'cpm'" %} ${cpm}
      {% elsif metric_1_selector._parameter_value == "'cpa'" %} ${cpa}
      {% elsif metric_1_selector._parameter_value == "'convRate'" %} ${conversion_rate}
      {% elsif metric_1_selector._parameter_value == "'roas'" %} ${roas}
      {% elsif metric_1_selector._parameter_value == "'impressionShare'" %} ${impression_share}
      {% elsif metric_1_selector._parameter_value == "'lostIsRank'" %} ${total_search_lost_is_rank}
      {% elsif metric_1_selector._parameter_value == "'lostIsBudget'" %} ${total_search_lost_is_budget}
      {% else %} ${total_impressions}
      {% endif %} ;;
    html:
      {% if metric_1_selector._parameter_value == "'ctr'"
         or metric_1_selector._parameter_value == "'convRate'"
         or metric_1_selector._parameter_value == "'impressionShare'" %}
        {{ value | times: 100 | round: 2 }}%
      {% elsif metric_1_selector._parameter_value == "'cost'"
         or metric_1_selector._parameter_value == "'revenue'"
         or metric_1_selector._parameter_value == "'cpc'"
         or metric_1_selector._parameter_value == "'cpm'"
         or metric_1_selector._parameter_value == "'cpa'" %}
        &#36;{{ value | round: 2 }}
      {% else %}
        {{ rendered_value }}
      {% endif %} ;;
  }

  measure: metric_2 {
    group_label: "Dashboard Controls"
    label: "Select 2Nd Metric"
    label_from_parameter: metric_2_selector
    description: "Metric selected in the 'Select 2nd Metric' dropdown."
    type: number
    sql:
      {% if metric_2_selector._parameter_value == "'impressions'" %} ${total_impressions}
      {% elsif metric_2_selector._parameter_value == "'clicks'" %} ${total_clicks}
      {% elsif metric_2_selector._parameter_value == "'cost'" %} ${total_cost}
      {% elsif metric_2_selector._parameter_value == "'conversions'" %} ${total_conversions_measure}
      {% elsif metric_2_selector._parameter_value == "'revenue'" %} ${total_revenue}
      {% elsif metric_2_selector._parameter_value == "'cpc'" %} ${cpc}
      {% elsif metric_2_selector._parameter_value == "'cpm'" %} ${cpm}
      {% elsif metric_2_selector._parameter_value == "'cpa'" %} ${cpa}
      {% elsif metric_2_selector._parameter_value == "'convRate'" %} ${conversion_rate}
      {% elsif metric_2_selector._parameter_value == "'roas'" %} ${roas}
      {% elsif metric_2_selector._parameter_value == "'impressionShare'" %} ${impression_share}
      {% elsif metric_2_selector._parameter_value == "'lostIsRank'" %} ${total_search_lost_is_rank}
      {% elsif metric_2_selector._parameter_value == "'lostIsBudget'" %} ${total_search_lost_is_budget}
      {% else %} ${ctr}
      {% endif %} ;;
    html:
      {% if metric_2_selector._parameter_value == "'ctr'"
         or metric_2_selector._parameter_value == "'convRate'"
         or metric_2_selector._parameter_value == "'impressionShare'" %}
        {{ value | times: 100 | round: 2 }}%
      {% elsif metric_2_selector._parameter_value == "'cost'"
         or metric_2_selector._parameter_value == "'revenue'"
         or metric_2_selector._parameter_value == "'cpc'"
         or metric_2_selector._parameter_value == "'cpm'"
         or metric_2_selector._parameter_value == "'cpa'" %}
        &#36;{{ value | round: 2 }}
      {% else %}
        {{ rendered_value }}
      {% endif %} ;;
  }

  # ===========================================================================
  # "Select 1st Metric" dropdown — independent copy for the Conversion tab's
  # "Breakdown 1 vs Breakdown 2" chart.
  # ===========================================================================

  parameter: metric_selector_conv_s2 {
    group_label: "Dashboard Controls"
    label: "Select 1St Metric"
    description: "Metric plotted on the primary (left) axis."
    type: string
    default_value: "impressions"
    allowed_value: { label: "Impressions"            value: "impressions" }
    allowed_value: { label: "Clicks"                 value: "clicks" }
    allowed_value: { label: "Cost"                   value: "cost" }
    allowed_value: { label: "Conversions"            value: "conversions" }
    allowed_value: { label: "Revenue"                value: "revenue" }
    allowed_value: { label: "CTR"                    value: "ctr" }
    allowed_value: { label: "CPC"                    value: "cpc" }
    allowed_value: { label: "CPM"                    value: "cpm" }
    allowed_value: { label: "CPA"                    value: "cpa" }
    allowed_value: { label: "Conversion Rate"        value: "convRate" }
    allowed_value: { label: "ROAS"                   value: "roas" }
    allowed_value: { label: "Impression Share"       value: "impressionShare" }
    allowed_value: { label: "Search Lost IS (Rank)"  value: "lostIsRank" }
    allowed_value: { label: "Search Lost IS (Budget)" value: "lostIsBudget" }
  }

  measure: metric_conv_s2 {
    group_label: "Dashboard Controls"
    label: "Select Metric"
    label_from_parameter: metric_selector_conv_s2
    description: "Metric selected in the 'Select 1st Metric' dropdown."
    type: number
    sql:
      {% if metric_selector_conv_s2._parameter_value == "'clicks'" %} ${total_clicks}
      {% elsif metric_selector_conv_s2._parameter_value == "'cost'" %} ${total_cost}
      {% elsif metric_selector_conv_s2._parameter_value == "'conversions'" %} ${total_conversions_measure}
      {% elsif metric_selector_conv_s2._parameter_value == "'revenue'" %} ${total_revenue}
      {% elsif metric_selector_conv_s2._parameter_value == "'ctr'" %} ${ctr}
      {% elsif metric_selector_conv_s2._parameter_value == "'cpc'" %} ${cpc}
      {% elsif metric_selector_conv_s2._parameter_value == "'cpm'" %} ${cpm}
      {% elsif metric_selector_conv_s2._parameter_value == "'cpa'" %} ${cpa}
      {% elsif metric_selector_conv_s2._parameter_value == "'convRate'" %} ${conversion_rate}
      {% elsif metric_selector_conv_s2._parameter_value == "'roas'" %} ${roas}
      {% elsif metric_selector_conv_s2._parameter_value == "'impressionShare'" %} ${impression_share}
      {% elsif metric_selector_conv_s2._parameter_value == "'lostIsRank'" %} ${total_search_lost_is_rank}
      {% elsif metric_selector_conv_s2._parameter_value == "'lostIsBudget'" %} ${total_search_lost_is_budget}
      {% else %} ${total_impressions}
      {% endif %} ;;
    html:
      {% if metric_selector_conv_s2._parameter_value == "'ctr'"
         or metric_selector_conv_s2._parameter_value == "'convRate'"
         or metric_selector_conv_s2._parameter_value == "'impressionShare'" %}
        {{ value | times: 100 | round: 2 }}%
      {% elsif metric_selector_conv_s2._parameter_value == "'cost'"
         or metric_selector_conv_s2._parameter_value == "'revenue'"
         or metric_selector_conv_s2._parameter_value == "'cpc'"
         or metric_selector_conv_s2._parameter_value == "'cpm'"
         or metric_selector_conv_s2._parameter_value == "'cpa'" %}
        &#36;{{ value | round: 2 }}
      {% else %}
        {{ rendered_value }}
      {% endif %} ;;
  }

  # ===========================================================================
  # "Select 1st Metric" dropdown — independent copy for the Conversion tab's
  # "Top campaigns" chart.
  # ===========================================================================

  parameter: metric_selector_conv_s3 {
    group_label: "Dashboard Controls"
    label: "Select 1St Metric"
    description: "Metric plotted on the primary (left) axis."
    type: string
    default_value: "impressions"
    allowed_value: { label: "Impressions"            value: "impressions" }
    allowed_value: { label: "Clicks"                 value: "clicks" }
    allowed_value: { label: "Cost"                   value: "cost" }
    allowed_value: { label: "Conversions"            value: "conversions" }
    allowed_value: { label: "Revenue"                value: "revenue" }
    allowed_value: { label: "CTR"                    value: "ctr" }
    allowed_value: { label: "CPC"                    value: "cpc" }
    allowed_value: { label: "CPM"                    value: "cpm" }
    allowed_value: { label: "CPA"                    value: "cpa" }
    allowed_value: { label: "Conversion Rate"        value: "convRate" }
    allowed_value: { label: "ROAS"                   value: "roas" }
    allowed_value: { label: "Impression Share"       value: "impressionShare" }
    allowed_value: { label: "Search Lost IS (Rank)"  value: "lostIsRank" }
    allowed_value: { label: "Search Lost IS (Budget)" value: "lostIsBudget" }
  }

  measure: metric_conv_s3 {
    group_label: "Dashboard Controls"
    label: "Select Metric"
    label_from_parameter: metric_selector_conv_s3
    description: "Metric selected in the 'Select 1st Metric' dropdown."
    type: number
    sql:
      {% if metric_selector_conv_s3._parameter_value == "'clicks'" %} ${total_clicks}
      {% elsif metric_selector_conv_s3._parameter_value == "'cost'" %} ${total_cost}
      {% elsif metric_selector_conv_s3._parameter_value == "'conversions'" %} ${total_conversions_measure}
      {% elsif metric_selector_conv_s3._parameter_value == "'revenue'" %} ${total_revenue}
      {% elsif metric_selector_conv_s3._parameter_value == "'ctr'" %} ${ctr}
      {% elsif metric_selector_conv_s3._parameter_value == "'cpc'" %} ${cpc}
      {% elsif metric_selector_conv_s3._parameter_value == "'cpm'" %} ${cpm}
      {% elsif metric_selector_conv_s3._parameter_value == "'cpa'" %} ${cpa}
      {% elsif metric_selector_conv_s3._parameter_value == "'convRate'" %} ${conversion_rate}
      {% elsif metric_selector_conv_s3._parameter_value == "'roas'" %} ${roas}
      {% elsif metric_selector_conv_s3._parameter_value == "'impressionShare'" %} ${impression_share}
      {% elsif metric_selector_conv_s3._parameter_value == "'lostIsRank'" %} ${total_search_lost_is_rank}
      {% elsif metric_selector_conv_s3._parameter_value == "'lostIsBudget'" %} ${total_search_lost_is_budget}
      {% else %} ${total_impressions}
      {% endif %} ;;
    html:
      {% if metric_selector_conv_s3._parameter_value == "'ctr'"
         or metric_selector_conv_s3._parameter_value == "'convRate'"
         or metric_selector_conv_s3._parameter_value == "'impressionShare'" %}
        {{ value | times: 100 | round: 2 }}%
      {% elsif metric_selector_conv_s3._parameter_value == "'cost'"
         or metric_selector_conv_s3._parameter_value == "'revenue'"
         or metric_selector_conv_s3._parameter_value == "'cpc'"
         or metric_selector_conv_s3._parameter_value == "'cpm'"
         or metric_selector_conv_s3._parameter_value == "'cpa'" %}
        &#36;{{ value | round: 2 }}
      {% else %}
        {{ rendered_value }}
      {% endif %} ;;
  }

  # ===========================================================================
  # "Select 1st Metric" dropdown — independent copy for the Traffic tab's
  # "Performance Over Time" chart.
  # ===========================================================================

  # ===========================================================================
  # Traffic tab — Independent metric selectors per chart
  # ===========================================================================

  parameter: traffic_trend_metric_selector {
    group_label: "Dashboard Controls"
    label: "Select 1St Metric"
    description: "Metric plotted on the primary (left) axis."
    type: string
    default_value: "clicks"
    allowed_value: { label: "Impressions"            value: "impressions" }
    allowed_value: { label: "Clicks"                 value: "clicks" }
    allowed_value: { label: "Cost"                   value: "cost" }
    allowed_value: { label: "Conversions"            value: "conversions" }
    allowed_value: { label: "Revenue"                value: "revenue" }
    allowed_value: { label: "CTR"                    value: "ctr" }
    allowed_value: { label: "CPC"                    value: "cpc" }
    allowed_value: { label: "CPM"                    value: "cpm" }
    allowed_value: { label: "CPA"                    value: "cpa" }
    allowed_value: { label: "Conversion Rate"        value: "convRate" }
    allowed_value: { label: "ROAS"                   value: "roas" }
    allowed_value: { label: "Impression Share"       value: "impressionShare" }
    allowed_value: { label: "Search Lost IS (Rank)"  value: "lostIsRank" }
    allowed_value: { label: "Search Lost IS (Budget)" value: "lostIsBudget" }
  }

  measure: traffic_trend_metric_1 {
    group_label: "Dashboard Controls"
    label: "Select Metric"
    label_from_parameter: traffic_trend_metric_selector
    description: "Metric selected in the 'Select 1st Metric' dropdown."
    type: number
    sql:
      {% if traffic_trend_metric_selector._parameter_value == "'clicks'" %} ${total_clicks}
      {% elsif traffic_trend_metric_selector._parameter_value == "'cost'" %} ${total_cost}
      {% elsif traffic_trend_metric_selector._parameter_value == "'conversions'" %} ${total_conversions_filtered}
      {% elsif traffic_trend_metric_selector._parameter_value == "'revenue'" %} ${total_revenue}
      {% elsif traffic_trend_metric_selector._parameter_value == "'ctr'" %} ${ctr}
      {% elsif traffic_trend_metric_selector._parameter_value == "'cpc'" %} ${cpc}
      {% elsif traffic_trend_metric_selector._parameter_value == "'cpm'" %} ${cpm}
      {% elsif traffic_trend_metric_selector._parameter_value == "'cpa'" %} ${cpa_filtered}
      {% elsif traffic_trend_metric_selector._parameter_value == "'convRate'" %} ${conversion_rate_filtered}
      {% elsif traffic_trend_metric_selector._parameter_value == "'roas'" %} ${roas_filtered}
      {% elsif traffic_trend_metric_selector._parameter_value == "'impressionShare'" %} ${impression_share}
      {% elsif traffic_trend_metric_selector._parameter_value == "'lostIsRank'" %} ${total_search_lost_is_rank}
      {% elsif traffic_trend_metric_selector._parameter_value == "'lostIsBudget'" %} ${total_search_lost_is_budget}
      {% else %} ${total_impressions}
      {% endif %} ;;
    html:
      {% if traffic_trend_metric_selector._parameter_value == "'ctr'"
         or traffic_trend_metric_selector._parameter_value == "'convRate'"
         or traffic_trend_metric_selector._parameter_value == "'impressionShare'" %}
        {{ value | times: 100 | round: 2 }}%
      {% elsif traffic_trend_metric_selector._parameter_value == "'cost'"
         or traffic_trend_metric_selector._parameter_value == "'revenue'"
         or traffic_trend_metric_selector._parameter_value == "'cpc'"
         or traffic_trend_metric_selector._parameter_value == "'cpm'"
         or traffic_trend_metric_selector._parameter_value == "'cpa'" %}
        &#36;{{ value | round: 2 }}
      {% else %}
        {{ rendered_value }}
      {% endif %} ;;
  }

  parameter: dump_metric_selector {
    group_label: "Dashboard Controls"
    label: "Metric"
    description: "Metric shown in the 'Campaign dump' table."
    type: string
    default_value: "clicks"
    allowed_value: { label: "Impressions"             value: "impressions" }
    allowed_value: { label: "Clicks"                  value: "clicks" }
    allowed_value: { label: "Cost"                    value: "cost" }
    allowed_value: { label: "Conversions"             value: "conversions" }
    allowed_value: { label: "Revenue"                 value: "revenue" }
    allowed_value: { label: "CTR"                     value: "ctr" }
    allowed_value: { label: "CPC"                     value: "cpc" }
    allowed_value: { label: "CPM"                     value: "cpm" }
    allowed_value: { label: "CPA"                     value: "cpa" }
    allowed_value: { label: "Conversion Rate"         value: "convRate" }
    allowed_value: { label: "ROAS"                    value: "roas" }
    allowed_value: { label: "Impression Share"        value: "impressionShare" }
    allowed_value: { label: "Search Lost IS (Rank)"   value: "lostIsRank" }
    allowed_value: { label: "Search Lost IS (Budget)" value: "lostIsBudget" }
  }

  measure: dump_selected_metric {
    group_label: "Dashboard Controls"
    label: "Metric"
    label_from_parameter: dump_metric_selector
    description: "Metric selected in the 'Metric' dropdown for 'Campaign dump'."
    type: number
    sql:
      {% if dump_metric_selector._parameter_value == "'clicks'" %} ${total_clicks}
      {% elsif dump_metric_selector._parameter_value == "'cost'" %} ${total_cost}
      {% elsif dump_metric_selector._parameter_value == "'conversions'" %} ${total_conversions_filtered}
      {% elsif dump_metric_selector._parameter_value == "'revenue'" %} ${total_revenue}
      {% elsif dump_metric_selector._parameter_value == "'ctr'" %} ${ctr}
      {% elsif dump_metric_selector._parameter_value == "'cpc'" %} ${cpc}
      {% elsif dump_metric_selector._parameter_value == "'cpm'" %} ${cpm}
      {% elsif dump_metric_selector._parameter_value == "'cpa'" %} ${cpa_filtered}
      {% elsif dump_metric_selector._parameter_value == "'convRate'" %} ${conversion_rate_filtered}
      {% elsif dump_metric_selector._parameter_value == "'roas'" %} ${roas_filtered}
      {% elsif dump_metric_selector._parameter_value == "'impressionShare'" %} ${impression_share}
      {% elsif dump_metric_selector._parameter_value == "'lostIsRank'" %} ${total_search_lost_is_rank}
      {% elsif dump_metric_selector._parameter_value == "'lostIsBudget'" %} ${total_search_lost_is_budget}
      {% else %} ${total_impressions}
      {% endif %} ;;
    html:
      {% if dump_metric_selector._parameter_value == "'ctr'"
         or dump_metric_selector._parameter_value == "'convRate'"
         or dump_metric_selector._parameter_value == "'impressionShare'" %}
        {{ value | times: 100 | round: 2 }}%
      {% elsif dump_metric_selector._parameter_value == "'cost'"
         or dump_metric_selector._parameter_value == "'revenue'"
         or dump_metric_selector._parameter_value == "'cpc'"
         or dump_metric_selector._parameter_value == "'cpm'"
         or dump_metric_selector._parameter_value == "'cpa'" %}
        &#36;{{ value | round: 2 }}
      {% else %}
        {{ rendered_value }}
      {% endif %} ;;
  }

  measure: traffic_trend_metric_2_selectable {
    group_label: "Dashboard Controls"
    label: "Select 2Nd Metric"
    label_from_parameter: traffic_trend_metric_2_selector
    description: "2nd metric selected in 'Clicks & CTR over time' chart (selectable; Clicks is fixed)."
    type: number
    sql:
      {% if traffic_trend_metric_2_selector._parameter_value == "'impressions'" %} ${total_impressions}
      {% elsif traffic_trend_metric_2_selector._parameter_value == "'cost'" %} ${total_cost}
      {% elsif traffic_trend_metric_2_selector._parameter_value == "'conversions'" %} ${total_conversions_measure}
      {% elsif traffic_trend_metric_2_selector._parameter_value == "'revenue'" %} ${total_revenue}
      {% elsif traffic_trend_metric_2_selector._parameter_value == "'ctr'" %} ${ctr}
      {% elsif traffic_trend_metric_2_selector._parameter_value == "'cpc'" %} ${cpc}
      {% elsif traffic_trend_metric_2_selector._parameter_value == "'cpm'" %} ${cpm}
      {% elsif traffic_trend_metric_2_selector._parameter_value == "'cpa'" %} ${cpa}
      {% elsif traffic_trend_metric_2_selector._parameter_value == "'convRate'" %} ${conversion_rate}
      {% elsif traffic_trend_metric_2_selector._parameter_value == "'roas'" %} ${roas}
      {% else %} ${ctr}
      {% endif %} ;;
    html:
      {% if traffic_trend_metric_2_selector._parameter_value == "'ctr'"
         or traffic_trend_metric_2_selector._parameter_value == "'convRate'"
         or traffic_trend_metric_2_selector._parameter_value == "'impressionShare'" %}
        {{ value | times: 100 | round: 2 }}%
      {% elsif traffic_trend_metric_2_selector._parameter_value == "'cost'"
         or traffic_trend_metric_2_selector._parameter_value == "'revenue'"
         or traffic_trend_metric_2_selector._parameter_value == "'cpc'"
         or traffic_trend_metric_2_selector._parameter_value == "'cpm'"
         or traffic_trend_metric_2_selector._parameter_value == "'cpa'" %}
        &#36;{{ value | round: 2 }}
      {% else %}
        {{ rendered_value }}
      {% endif %} ;;
  }

  parameter: traffic_breakdown_metric_selector {
    group_label: "Dashboard Controls"
    label: "Select 1St Metric"
    description: "Metric plotted on the primary (left) axis."
    type: string
    default_value: "impressions"
    allowed_value: { label: "Impressions"            value: "impressions" }
    allowed_value: { label: "Clicks"                 value: "clicks" }
    allowed_value: { label: "Cost"                   value: "cost" }
    allowed_value: { label: "Conversions"            value: "conversions" }
    allowed_value: { label: "Revenue"                value: "revenue" }
    allowed_value: { label: "CTR"                    value: "ctr" }
    allowed_value: { label: "CPC"                    value: "cpc" }
    allowed_value: { label: "CPM"                    value: "cpm" }
    allowed_value: { label: "CPA"                    value: "cpa" }
    allowed_value: { label: "Conversion Rate"        value: "convRate" }
    allowed_value: { label: "ROAS"                   value: "roas" }
    allowed_value: { label: "Impression Share"       value: "impressionShare" }
    allowed_value: { label: "Search Lost IS (Rank)"  value: "lostIsRank" }
    allowed_value: { label: "Search Lost IS (Budget)" value: "lostIsBudget" }
  }

  measure: traffic_breakdown_metric_1 {
    group_label: "Dashboard Controls"
    label: "Select Metric"
    label_from_parameter: traffic_breakdown_metric_selector
    description: "Metric selected in the 'Select 1st Metric' dropdown."
    type: number
    sql:
      {% if traffic_breakdown_metric_selector._parameter_value == "'clicks'" %} ${total_clicks}
      {% elsif traffic_breakdown_metric_selector._parameter_value == "'cost'" %} ${total_cost}
      {% elsif traffic_breakdown_metric_selector._parameter_value == "'conversions'" %} ${total_conversions_measure}
      {% elsif traffic_breakdown_metric_selector._parameter_value == "'revenue'" %} ${total_revenue}
      {% elsif traffic_breakdown_metric_selector._parameter_value == "'ctr'" %} ${ctr}
      {% elsif traffic_breakdown_metric_selector._parameter_value == "'cpc'" %} ${cpc}
      {% elsif traffic_breakdown_metric_selector._parameter_value == "'cpm'" %} ${cpm}
      {% elsif traffic_breakdown_metric_selector._parameter_value == "'cpa'" %} ${cpa}
      {% elsif traffic_breakdown_metric_selector._parameter_value == "'convRate'" %} ${conversion_rate}
      {% elsif traffic_breakdown_metric_selector._parameter_value == "'roas'" %} ${roas}
      {% elsif traffic_breakdown_metric_selector._parameter_value == "'impressionShare'" %} ${impression_share}
      {% elsif traffic_breakdown_metric_selector._parameter_value == "'lostIsRank'" %} ${total_search_lost_is_rank}
      {% elsif traffic_breakdown_metric_selector._parameter_value == "'lostIsBudget'" %} ${total_search_lost_is_budget}
      {% else %} ${total_impressions}
      {% endif %} ;;
    html:
      {% if traffic_breakdown_metric_selector._parameter_value == "'ctr'"
         or traffic_breakdown_metric_selector._parameter_value == "'convRate'"
         or traffic_breakdown_metric_selector._parameter_value == "'impressionShare'" %}
        {{ value | times: 100 | round: 2 }}%
      {% elsif traffic_breakdown_metric_selector._parameter_value == "'cost'"
         or traffic_breakdown_metric_selector._parameter_value == "'revenue'"
         or traffic_breakdown_metric_selector._parameter_value == "'cpc'"
         or traffic_breakdown_metric_selector._parameter_value == "'cpm'"
         or traffic_breakdown_metric_selector._parameter_value == "'cpa'" %}
        &#36;{{ value | round: 2 }}
      {% else %}
        {{ rendered_value }}
      {% endif %} ;;
  }

  parameter: traffic_campaign_metric_selector {
    group_label: "Dashboard Controls"
    label: "Select 1St Metric"
    description: "Metric plotted on the primary (left) axis."
    type: string
    default_value: "impressions"
    allowed_value: { label: "Impressions"            value: "impressions" }
    allowed_value: { label: "Clicks"                 value: "clicks" }
    allowed_value: { label: "Cost"                   value: "cost" }
    allowed_value: { label: "Conversions"            value: "conversions" }
    allowed_value: { label: "Revenue"                value: "revenue" }
    allowed_value: { label: "CTR"                    value: "ctr" }
    allowed_value: { label: "CPC"                    value: "cpc" }
    allowed_value: { label: "CPM"                    value: "cpm" }
    allowed_value: { label: "CPA"                    value: "cpa" }
    allowed_value: { label: "Conversion Rate"        value: "convRate" }
    allowed_value: { label: "ROAS"                   value: "roas" }
    allowed_value: { label: "Impression Share"       value: "impressionShare" }
    allowed_value: { label: "Search Lost IS (Rank)"  value: "lostIsRank" }
    allowed_value: { label: "Search Lost IS (Budget)" value: "lostIsBudget" }
  }

  measure: traffic_campaign_metric_1 {
    group_label: "Dashboard Controls"
    label: "Select Metric"
    label_from_parameter: traffic_campaign_metric_selector
    description: "Metric selected in the 'Select 1st Metric' dropdown."
    type: number
    sql:
      {% if traffic_campaign_metric_selector._parameter_value == "'clicks'" %} ${total_clicks}
      {% elsif traffic_campaign_metric_selector._parameter_value == "'cost'" %} ${total_cost}
      {% elsif traffic_campaign_metric_selector._parameter_value == "'conversions'" %} ${total_conversions_filtered}
      {% elsif traffic_campaign_metric_selector._parameter_value == "'revenue'" %} ${total_revenue}
      {% elsif traffic_campaign_metric_selector._parameter_value == "'ctr'" %} ${ctr}
      {% elsif traffic_campaign_metric_selector._parameter_value == "'cpc'" %} ${cpc}
      {% elsif traffic_campaign_metric_selector._parameter_value == "'cpm'" %} ${cpm}
      {% elsif traffic_campaign_metric_selector._parameter_value == "'cpa'" %} ${cpa_filtered}
      {% elsif traffic_campaign_metric_selector._parameter_value == "'convRate'" %} ${conversion_rate_filtered}
      {% elsif traffic_campaign_metric_selector._parameter_value == "'roas'" %} ${roas_filtered}
      {% elsif traffic_campaign_metric_selector._parameter_value == "'impressionShare'" %} ${impression_share}
      {% elsif traffic_campaign_metric_selector._parameter_value == "'lostIsRank'" %} ${total_search_lost_is_rank}
      {% elsif traffic_campaign_metric_selector._parameter_value == "'lostIsBudget'" %} ${total_search_lost_is_budget}
      {% else %} ${total_clicks}
      {% endif %} ;;
    html:
      {% if traffic_campaign_metric_selector._parameter_value == "'ctr'"
         or traffic_campaign_metric_selector._parameter_value == "'convRate'"
         or traffic_campaign_metric_selector._parameter_value == "'impressionShare'" %}
        {{ value | times: 100 | round: 2 }}%
      {% elsif traffic_campaign_metric_selector._parameter_value == "'cost'"
         or traffic_campaign_metric_selector._parameter_value == "'revenue'"
         or traffic_campaign_metric_selector._parameter_value == "'cpc'"
         or traffic_campaign_metric_selector._parameter_value == "'cpm'"
         or traffic_campaign_metric_selector._parameter_value == "'cpa'" %}
        &#36;{{ value | round: 2 }}
      {% else %}
        {{ rendered_value }}
      {% endif %} ;;
  }

  # ===========================================================================
  # Targeting tab — Independent metric selectors per chart
  # ===========================================================================

  parameter: targeting_trend_metric_selector {
    group_label: "Dashboard Controls"
    label: "Select 1St Metric"
    description: "Metric plotted on the primary (left) axis."
    type: string
    default_value: "impressions"
    allowed_value: { label: "Impressions"            value: "impressions" }
    allowed_value: { label: "Clicks"                 value: "clicks" }
    allowed_value: { label: "Cost"                   value: "cost" }
    allowed_value: { label: "Conversions"            value: "conversions" }
    allowed_value: { label: "Revenue"                value: "revenue" }
    allowed_value: { label: "CTR"                    value: "ctr" }
    allowed_value: { label: "CPC"                    value: "cpc" }
    allowed_value: { label: "CPM"                    value: "cpm" }
    allowed_value: { label: "CPA"                    value: "cpa" }
    allowed_value: { label: "Conversion Rate"        value: "convRate" }
    allowed_value: { label: "ROAS"                   value: "roas" }
    allowed_value: { label: "Impression Share"       value: "impressionShare" }
    allowed_value: { label: "Search Lost IS (Rank)"  value: "lostIsRank" }
    allowed_value: { label: "Search Lost IS (Budget)" value: "lostIsBudget" }
  }

  measure: targeting_trend_metric_1 {
    group_label: "Dashboard Controls"
    label: "Select Metric"
    label_from_parameter: targeting_trend_metric_selector
    description: "Metric selected in the 'Select 1st Metric' dropdown."
    type: number
    sql:
      {% if targeting_trend_metric_selector._parameter_value == "'clicks'" %} ${total_clicks}
      {% elsif targeting_trend_metric_selector._parameter_value == "'cost'" %} ${total_cost}
      {% elsif targeting_trend_metric_selector._parameter_value == "'conversions'" %} ${total_conversions_measure}
      {% elsif targeting_trend_metric_selector._parameter_value == "'revenue'" %} ${total_revenue}
      {% elsif targeting_trend_metric_selector._parameter_value == "'ctr'" %} ${ctr}
      {% elsif targeting_trend_metric_selector._parameter_value == "'cpc'" %} ${cpc}
      {% elsif targeting_trend_metric_selector._parameter_value == "'cpm'" %} ${cpm}
      {% elsif targeting_trend_metric_selector._parameter_value == "'cpa'" %} ${cpa}
      {% elsif targeting_trend_metric_selector._parameter_value == "'convRate'" %} ${conversion_rate}
      {% elsif targeting_trend_metric_selector._parameter_value == "'roas'" %} ${roas}
      {% elsif targeting_trend_metric_selector._parameter_value == "'impressionShare'" %} ${impression_share}
      {% elsif targeting_trend_metric_selector._parameter_value == "'lostIsRank'" %} ${total_search_lost_is_rank}
      {% elsif targeting_trend_metric_selector._parameter_value == "'lostIsBudget'" %} ${total_search_lost_is_budget}
      {% else %} ${total_impressions}
      {% endif %} ;;
    html:
      {% if targeting_trend_metric_selector._parameter_value == "'ctr'"
         or targeting_trend_metric_selector._parameter_value == "'convRate'"
         or targeting_trend_metric_selector._parameter_value == "'impressionShare'" %}
        {{ value | times: 100 | round: 2 }}%
      {% elsif targeting_trend_metric_selector._parameter_value == "'cost'"
         or targeting_trend_metric_selector._parameter_value == "'revenue'"
         or targeting_trend_metric_selector._parameter_value == "'cpc'"
         or targeting_trend_metric_selector._parameter_value == "'cpm'"
         or targeting_trend_metric_selector._parameter_value == "'cpa'" %}
        &#36;{{ value | round: 2 }}
      {% else %}
        {{ rendered_value }}
      {% endif %} ;;
  }

  parameter: targeting_search_metric_selector {
    group_label: "Dashboard Controls"
    label: "Select 1St Metric"
    description: "Metric plotted on the primary (left) axis."
    type: string
    default_value: "impressions"
    allowed_value: { label: "Impressions"            value: "impressions" }
    allowed_value: { label: "Clicks"                 value: "clicks" }
    allowed_value: { label: "Cost"                   value: "cost" }
    allowed_value: { label: "Conversions"            value: "conversions" }
    allowed_value: { label: "Revenue"                value: "revenue" }
    allowed_value: { label: "CTR"                    value: "ctr" }
    allowed_value: { label: "CPC"                    value: "cpc" }
    allowed_value: { label: "CPM"                    value: "cpm" }
    allowed_value: { label: "CPA"                    value: "cpa" }
    allowed_value: { label: "Conversion Rate"        value: "convRate" }
    allowed_value: { label: "ROAS"                   value: "roas" }
    allowed_value: { label: "Impression Share"       value: "impressionShare" }
    allowed_value: { label: "Search Lost IS (Rank)"  value: "lostIsRank" }
    allowed_value: { label: "Search Lost IS (Budget)" value: "lostIsBudget" }
  }

  measure: targeting_search_metric_1 {
    group_label: "Dashboard Controls"
    label: "Select Metric"
    label_from_parameter: targeting_search_metric_selector
    description: "Metric selected in the 'Select 1st Metric' dropdown."
    type: number
    sql:
      {% if targeting_search_metric_selector._parameter_value == "'clicks'" %} ${total_clicks}
      {% elsif targeting_search_metric_selector._parameter_value == "'cost'" %} ${total_cost}
      {% elsif targeting_search_metric_selector._parameter_value == "'conversions'" %} ${total_conversions_measure}
      {% elsif targeting_search_metric_selector._parameter_value == "'revenue'" %} ${total_revenue}
      {% elsif targeting_search_metric_selector._parameter_value == "'ctr'" %} ${ctr}
      {% elsif targeting_search_metric_selector._parameter_value == "'cpc'" %} ${cpc}
      {% elsif targeting_search_metric_selector._parameter_value == "'cpm'" %} ${cpm}
      {% elsif targeting_search_metric_selector._parameter_value == "'cpa'" %} ${cpa}
      {% elsif targeting_search_metric_selector._parameter_value == "'convRate'" %} ${conversion_rate}
      {% elsif targeting_search_metric_selector._parameter_value == "'roas'" %} ${roas}
      {% elsif targeting_search_metric_selector._parameter_value == "'impressionShare'" %} ${impression_share}
      {% elsif targeting_search_metric_selector._parameter_value == "'lostIsRank'" %} ${total_search_lost_is_rank}
      {% elsif targeting_search_metric_selector._parameter_value == "'lostIsBudget'" %} ${total_search_lost_is_budget}
      {% else %} ${total_impressions}
      {% endif %} ;;
    html:
      {% if targeting_search_metric_selector._parameter_value == "'ctr'"
         or targeting_search_metric_selector._parameter_value == "'convRate'"
         or targeting_search_metric_selector._parameter_value == "'impressionShare'" %}
        {{ value | times: 100 | round: 2 }}%
      {% elsif targeting_search_metric_selector._parameter_value == "'cost'"
         or targeting_search_metric_selector._parameter_value == "'revenue'"
         or targeting_search_metric_selector._parameter_value == "'cpc'"
         or targeting_search_metric_selector._parameter_value == "'cpm'"
         or targeting_search_metric_selector._parameter_value == "'cpa'" %}
        &#36;{{ value | round: 2 }}
      {% else %}
        {{ rendered_value }}
      {% endif %} ;;
  }

  # ===========================================================================
  # ===========================================================================
  #  search_dashboard_v2 — "Paid Search Reporting Suite" metric layer
  #
  #  Port of the v1.5 interactive prototype
  #  (paid-search-reporting-suite-v1.5-prototype.html) onto this Explore.
  #
  #  Three ideas carry the whole port:
  #
  #  1. ONE comparison window engine (`comparison_mode` + the `cmp_*`
  #     measures). The prototype has two different comparison controls — the
  #     Overview's "Compare" pill (previous period / previous year / none) and
  #     the Pacing page's "Comparison window" button group (WoW, MoM, YoY,
  #     rolling 7/14/28, QTD, YTD). Both resolve to the same thing: a current
  #     window and a prior window. So they share one parameter and one set of
  #     windowed measures; the two pages just listen different dashboard
  #     filters into `comparison_mode`.
  #
  #  2. Windowed measures read the date range through the TEMPLATED filter
  #     `scorecard_date_range`, never through a field filter on `date_date`.
  #     A field filter becomes a WHERE clause and would delete the prior
  #     window's rows before the comparison can be computed. Tiles that need
  #     a comparison also carry `in_cmp_scope: "yes"` so the scan still prunes
  #     to the two windows.
  #
  #  3. ONE flexible metric selector (`flex_metric_selector`) and ONE flexible
  #     dimension selector (`flex_dimension_selector`) serve every "View
  #     controls" strip in the prototype. A LookML parameter is resolved per
  #     tile query, so N dashboard filters listening into the same parameter
  #     give N independently-controlled tiles — the prototype's per-tile view
  #     controls, without N copies of the same measure.
  #
  #  Not modelled, because the source table has no column for them: auction
  #  insights (competitor impression share, overlap, outranking), landing
  #  pages, audiences, ad creative / ad strength, quality score, and
  #  top-of-page / absolute-top rates. The prototype's Country filter is
  #  replaced by Brand / Non-Brand, which this table does carry.
  #
  #  Grain: the source table stacks three grains in one table (Granularity =
  #  AdGroup / Keyword / Search Term). Every dashboard tile pins one of
  #  them, exactly as search_dashboard.dashboard.lookml already does.
  # ===========================================================================
  # ===========================================================================

  # ---------------------------------------------------------------------------
  # Comparison window engine
  # ---------------------------------------------------------------------------

  parameter: comparison_mode {
    group_label: "Dashboard Controls"
    label: "Compare"
    description: "How the window chosen in Date Range is compared. The window itself comes from Date Range; on Performance Pacing, where there is no Date Range, the window comes from Comparison Window instead."
    type: string
    default_value: "prev"
    allowed_value: { label: "Previous Period"        value: "prev" }
    allowed_value: { label: "Same Period Last Year"  value: "py" }
    allowed_value: { label: "No Comparison"          value: "none" }
  }

  # Deliberately without a default_value. The cmp_* dimensions read it first and
  # fall through to Date Range when it is empty, which is how a tile that does
  # not listen to Comparison Window still resolves its own window. A default
  # here would set it on every tile and take the Date Range branch away.
  parameter: comparison_window {
    group_label: "Dashboard Controls"
    label: "Comparison Window"
    description: "A preset window for the tiles that have no Date Range of their own. Each one is compared against the equivalent window immediately before it."
    type: string
    allowed_value: { label: "Rolling 7 Days"   value: "r7" }
    allowed_value: { label: "Rolling 28 Days"  value: "r28" }
    allowed_value: { label: "Rolling 91 Days"  value: "r91" }
    allowed_value: { label: "Month To Date"    value: "mtd" }
    allowed_value: { label: "Quarter To Date"  value: "qtd" }
    allowed_value: { label: "Year To Date"     value: "ytd" }
  }

  # `scorecard_date_range` (defined further up this file) is the templated
  # "Date Range" filter. When the dashboard has not set it, the windows fall
  # back to the last 28 days of data so a tile is never empty.
  #
  # The five window bounds below are SQL helpers, not fields anyone selects, so
  # they are declared `type: string` even though every one of them returns a
  # DATE. A `type: date` dimension is rendered as TO_CHAR(TO_DATE(x),
  # 'YYYY-MM-DD') wherever it is referenced — Looker normalises dates for
  # display — and the DATEADD, DATEDIFF and DATE_TRUNC calls wrapped around
  # these would then be handed a VARCHAR. `type: string` inlines the SQL
  # untouched, and Snowflake keeps the real DATE type. Dimensions that are
  # actually displayed, such as longrun_bucket, stay `type: date`.

  dimension: cmp_anchor_date {
    hidden: yes
    type: string
    sql: (SELECT MAX("Date"::DATE) FROM "DBO"."Stokke_Pacing_Looker_dtable") ;;
  }

  dimension: cmp_current_start {
    hidden: yes
    type: string
    sql:
      {% if comparison_window._parameter_value == "'r7'" %}
        DATEADD('day', -6, ${cmp_anchor_date})
      {% elsif comparison_window._parameter_value == "'r28'" %}
        DATEADD('day', -27, ${cmp_anchor_date})
      {% elsif comparison_window._parameter_value == "'r91'" %}
        DATEADD('day', -90, ${cmp_anchor_date})
      {% elsif comparison_window._parameter_value == "'mtd'" %}
        DATE_TRUNC('month', ${cmp_anchor_date})
      {% elsif comparison_window._parameter_value == "'qtd'" %}
        DATE_TRUNC('quarter', ${cmp_anchor_date})
      {% elsif comparison_window._parameter_value == "'ytd'" %}
        DATE_TRUNC('year', ${cmp_anchor_date})
      {% elsif scorecard_date_range._is_filtered %}
        ({% date_start scorecard_date_range %})::DATE
      {% else %}
        DATEADD('day', -27, ${cmp_anchor_date})
      {% endif %} ;;
  }

  dimension: cmp_current_end {
    hidden: yes
    type: string
    sql:
      {% if comparison_window._parameter_value == "'r7'" or comparison_window._parameter_value == "'r28'"
         or comparison_window._parameter_value == "'r91'" or comparison_window._parameter_value == "'mtd'"
         or comparison_window._parameter_value == "'qtd'" or comparison_window._parameter_value == "'ytd'" %}
        ${cmp_anchor_date}
      {% elsif scorecard_date_range._is_filtered %}
        DATEADD('day', -1, ({% date_end scorecard_date_range %})::DATE)
      {% else %}
        ${cmp_anchor_date}
      {% endif %} ;;
  }

  dimension: cmp_window_days {
    hidden: yes
    type: number
    sql: DATEDIFF('day', ${cmp_current_start}, ${cmp_current_end}) + 1 ;;
  }

  dimension: cmp_prior_start {
    hidden: yes
    type: string
    sql:
      {% if comparison_window._parameter_value == "'r7'" %}
        DATEADD('day', -13, ${cmp_anchor_date})
      {% elsif comparison_window._parameter_value == "'r28'" %}
        DATEADD('day', -55, ${cmp_anchor_date})
      {% elsif comparison_window._parameter_value == "'r91'" %}
        DATEADD('day', -181, ${cmp_anchor_date})
      {% elsif comparison_window._parameter_value == "'mtd'" %}
        DATEADD('month', -1, DATE_TRUNC('month', ${cmp_anchor_date}))
      {% elsif comparison_window._parameter_value == "'qtd'" %}
        DATEADD('quarter', -1, DATE_TRUNC('quarter', ${cmp_anchor_date}))
      {% elsif comparison_window._parameter_value == "'ytd'" %}
        DATEADD('year', -1, DATE_TRUNC('year', ${cmp_anchor_date}))
      {% elsif comparison_mode._parameter_value == "'py'" %}
        DATEADD('year', -1, ${cmp_current_start})
      {% else %}
        DATEADD('day', -${cmp_window_days}, ${cmp_current_start})
      {% endif %} ;;
  }

  dimension: cmp_prior_end {
    hidden: yes
    type: string
    sql:
      {% if comparison_mode._parameter_value == "'py'" %}
        DATEADD('year', -1, ${cmp_current_end})
      {% else %}
        DATEADD('day', ${cmp_window_days} - 1, ${cmp_prior_start})
      {% endif %} ;;
  }

  dimension: in_cmp_current {
    hidden: yes
    type: yesno
    sql: ${date_raw}::DATE BETWEEN ${cmp_current_start} AND ${cmp_current_end} ;;
  }

  dimension: in_cmp_prior {
    hidden: yes
    type: yesno
    sql:
      {% if comparison_mode._parameter_value == "'none'" %}
        FALSE
      {% else %}
        ${date_raw}::DATE BETWEEN ${cmp_prior_start} AND ${cmp_prior_end}
      {% endif %} ;;
  }

  dimension: in_cmp_scope {
    group_label: "Search V2"
    label: "In Comparison Scope"
    description: "Rows inside either the current or the comparison window. Put this on every tile that uses the cmp_* measures so the scan prunes to the two windows."
    type: yesno
    sql: (${in_cmp_current}) OR (${in_cmp_prior}) ;;
  }

  dimension: cmp_window_label {
    group_label: "Search V2"
    label: "Window"
    description: "Current or Comparison. Pivot on this to lay the two windows side by side."
    type: string
    order_by_field: cmp_window_sort
    sql: CASE WHEN ${in_cmp_current} THEN 'Current'
              WHEN ${in_cmp_prior} THEN 'Comparison' END ;;
  }

  dimension: cmp_window_sort {
    hidden: yes
    type: number
    sql: CASE WHEN ${in_cmp_current} THEN 1 WHEN ${in_cmp_prior} THEN 2 END ;;
  }

  dimension: cmp_day_index {
    group_label: "Search V2"
    label: "Day Of Window"
    description: "1-based day offset inside whichever window the row falls in. The x axis of the Pacing page's cumulative and efficiency charts."
    type: number
    sql: CASE WHEN ${in_cmp_current} THEN DATEDIFF('day', ${cmp_current_start}, ${date_raw}::DATE) + 1
              WHEN ${in_cmp_prior} THEN DATEDIFF('day', ${cmp_prior_start}, ${date_raw}::DATE) + 1 END ;;
  }

  # The trend charts take their own selectors rather than the shared
  # plain_metric_selector. The prototype offers five metrics there and pairs
  # each with a rate, while the Pacing tiles that share plain_metric_selector
  # need its full list; splitting them lets each keep what it needs. Looker
  # parameters cannot vary their options by another parameter, so the pairing
  # list is the fixed one the prototype shows against Spend.
  parameter: trend_metric_selector {
    group_label: "Dashboard Controls"
    label: "Metric"
    description: "Bar metric on the Overview and Deep Dive trend charts."
    type: string
    default_value: "spend"
    allowed_value: { label: "Impressions"       value: "impressions" }
    allowed_value: { label: "Clicks"            value: "clicks" }
    allowed_value: { label: "Spend"             value: "spend" }
    allowed_value: { label: "CTR"               value: "ctr" }
    allowed_value: { label: "CPC"               value: "cpc" }
    allowed_value: { label: "CPM"               value: "cpm" }
    allowed_value: { label: "Conversions"       value: "conversions" }
    allowed_value: { label: "Conv. Rate"        value: "convrate" }
    allowed_value: { label: "CPA"               value: "cpa" }
    allowed_value: { label: "Revenue"           value: "revenue" }
    allowed_value: { label: "ROAS"              value: "roas" }
    allowed_value: { label: "Value / Conv."     value: "aov" }
    allowed_value: { label: "Search Impr. Share" value: "impressionshare" }
  }

  parameter: trend_paired_selector {
    group_label: "Dashboard Controls"
    label: "Paired With"
    description: "Line metric on the Overview and Deep Dive trend charts."
    type: string
    default_value: "cpa"
    allowed_value: { label: "None"              value: "none" }
    allowed_value: { label: "Impressions"       value: "impressions" }
    allowed_value: { label: "Clicks"            value: "clicks" }
    allowed_value: { label: "Spend"             value: "spend" }
    allowed_value: { label: "CTR"               value: "ctr" }
    allowed_value: { label: "CPC"               value: "cpc" }
    allowed_value: { label: "CPM"               value: "cpm" }
    allowed_value: { label: "Conversions"       value: "conversions" }
    allowed_value: { label: "Conv. Rate"        value: "convrate" }
    allowed_value: { label: "CPA"               value: "cpa" }
    allowed_value: { label: "Revenue"           value: "revenue" }
    allowed_value: { label: "ROAS"              value: "roas" }
    allowed_value: { label: "Value / Conv."     value: "aov" }
    allowed_value: { label: "Search Impr. Share" value: "impressionshare" }
  }

  # flex_metric and flex_metric_prior do this for the Portfolio tiles; these
  # are the same idea over the Trend selectors, so the chart names its series
  # after fields rather than after a pivot whose labels follow the selector.
  measure: trend_metric_current {
    group_label: "Search V2"
    label_from_parameter: trend_metric_selector
    description: "Trend metric over the current comparison window."
    type: number
    sql:
      {% if trend_metric_selector._parameter_value == "'impressions'" %} ${cmp_impressions_current}
      {% elsif trend_metric_selector._parameter_value == "'clicks'" %} ${cmp_clicks_current}
      {% elsif trend_metric_selector._parameter_value == "'conversions'" %} ${cmp_conversions_sel_current}
      {% elsif trend_metric_selector._parameter_value == "'revenue'" %} ${cmp_revenue_sel_current}
      {% elsif trend_metric_selector._parameter_value == "'ctr'" %} ${cmp_ctr_current}
      {% elsif trend_metric_selector._parameter_value == "'cpc'" %} ${cmp_cpc_current}
      {% elsif trend_metric_selector._parameter_value == "'cpm'" %} ${cmp_cpm_current}
      {% elsif trend_metric_selector._parameter_value == "'convrate'" %} ${cmp_convrate_sel_current}
      {% elsif trend_metric_selector._parameter_value == "'cpa'" %} ${cmp_cpa_sel_current}
      {% elsif trend_metric_selector._parameter_value == "'roas'" %} ${cmp_roas_sel_current}
      {% elsif trend_metric_selector._parameter_value == "'aov'" %} ${cmp_aov_sel_current}
      {% elsif trend_metric_selector._parameter_value == "'impressionshare'" %} ${cmp_coverage_is_current}
      {% else %} ${cmp_cost_current}
      {% endif %} ;;
    html:
      {% if value == null %}&#8709;
      {% elsif trend_metric_selector._parameter_value == "'spend'" or trend_metric_selector._parameter_value == "'revenue'" %}
        {% if value >= 1000000 or value <= -1000000 %}&#36;{{ value | divided_by: 1000000.0 | round: 1 }}M{% elsif value >= 1000 or value <= -1000 %}&#36;{{ value | divided_by: 1000.0 | round: 0 }}K{% else %}&#36;{{ value | round: 0 }}{% endif %}
      {% elsif trend_metric_selector._parameter_value == "'cpc'" or trend_metric_selector._parameter_value == "'cpm'"
         or trend_metric_selector._parameter_value == "'cpa'"
         or trend_metric_selector._parameter_value == "'roas'"
         or trend_metric_selector._parameter_value == "'aov'" %}
        &#36;{{ value | round: 2 }}
      {% elsif trend_metric_selector._parameter_value == "'ctr'"
         or trend_metric_selector._parameter_value == "'convrate'" %}
        {{ value | times: 100 | round: 2 }}%
      {% elsif trend_metric_selector._parameter_value == "'impressionshare'" %}
        {{ value | times: 100 | round: 1 }}%
      {% else %}
        {% if value >= 1000000 or value <= -1000000 %}{{ value | divided_by: 1000000.0 | round: 2 }}M{% elsif value >= 1000 or value <= -1000 %}{{ value | divided_by: 1000.0 | round: 1 }}K{% else %}{{ value | round: 0 }}{% endif %}
      {% endif %} ;;
  }

  measure: trend_metric_prior {
    group_label: "Search V2"
    label: "Comparison"
    description: "Trend metric over the comparison window."
    type: number
    sql:
      {% if trend_metric_selector._parameter_value == "'impressions'" %} ${cmp_impressions_prior}
      {% elsif trend_metric_selector._parameter_value == "'clicks'" %} ${cmp_clicks_prior}
      {% elsif trend_metric_selector._parameter_value == "'conversions'" %} ${cmp_conversions_sel_prior}
      {% elsif trend_metric_selector._parameter_value == "'revenue'" %} ${cmp_revenue_sel_prior}
      {% elsif trend_metric_selector._parameter_value == "'ctr'" %} ${cmp_ctr_prior}
      {% elsif trend_metric_selector._parameter_value == "'cpc'" %} ${cmp_cpc_prior}
      {% elsif trend_metric_selector._parameter_value == "'cpm'" %} ${cmp_cpm_prior}
      {% elsif trend_metric_selector._parameter_value == "'convrate'" %} ${cmp_convrate_sel_prior}
      {% elsif trend_metric_selector._parameter_value == "'cpa'" %} ${cmp_cpa_sel_prior}
      {% elsif trend_metric_selector._parameter_value == "'roas'" %} ${cmp_roas_sel_prior}
      {% elsif trend_metric_selector._parameter_value == "'aov'" %} ${cmp_aov_sel_prior}
      {% elsif trend_metric_selector._parameter_value == "'impressionshare'" %} ${cmp_coverage_is_prior}
      {% else %} ${cmp_cost_prior}
      {% endif %} ;;
    html:
      {% if value == null %}&#8709;
      {% elsif trend_metric_selector._parameter_value == "'spend'" or trend_metric_selector._parameter_value == "'revenue'" %}
        {% if value >= 1000000 or value <= -1000000 %}&#36;{{ value | divided_by: 1000000.0 | round: 1 }}M{% elsif value >= 1000 or value <= -1000 %}&#36;{{ value | divided_by: 1000.0 | round: 0 }}K{% else %}&#36;{{ value | round: 0 }}{% endif %}
      {% elsif trend_metric_selector._parameter_value == "'cpc'" or trend_metric_selector._parameter_value == "'cpm'"
         or trend_metric_selector._parameter_value == "'cpa'"
         or trend_metric_selector._parameter_value == "'roas'"
         or trend_metric_selector._parameter_value == "'aov'" %}
        &#36;{{ value | round: 2 }}
      {% elsif trend_metric_selector._parameter_value == "'ctr'"
         or trend_metric_selector._parameter_value == "'convrate'" %}
        {{ value | times: 100 | round: 2 }}%
      {% elsif trend_metric_selector._parameter_value == "'impressionshare'" %}
        {{ value | times: 100 | round: 1 }}%
      {% else %}
        {% if value >= 1000000 or value <= -1000000 %}{{ value | divided_by: 1000000.0 | round: 2 }}M{% elsif value >= 1000 or value <= -1000 %}{{ value | divided_by: 1000.0 | round: 1 }}K{% else %}{{ value | round: 0 }}{% endif %}
      {% endif %} ;;
    drill_fields: []

    link: { label: "Drill By Campaign"  url: "@{DRILL_BY_CAMPAIGN}" }
    link: { label: "Drill By Ad Group"  url: "@{DRILL_BY_AD_GROUP}" }
    link: { label: "Drill By Keyword"  url: "@{DRILL_BY_KEYWORD}" }
    link: { label: "Drill By Search Term"  url: "@{DRILL_BY_SEARCH_TERM}" }
    link: { label: "Drill By Device"  url: "@{DRILL_BY_DEVICE}" }
    link: { label: "Drill By Day"  url: "@{DRILL_BY_DAY}" }
    link: { label: "Drill By Week"  url: "@{DRILL_BY_WEEK}" }
  }

  measure: trend_paired_current {
    group_label: "Search V2"
    label_from_parameter: trend_paired_selector
    description: "Trend paired metric over the current comparison window."
    type: number
    sql:
      {% if trend_paired_selector._parameter_value == "'none'" %} NULL
      {% elsif trend_paired_selector._parameter_value == "'spend'" %} ${cmp_cost_current}
      {% elsif trend_paired_selector._parameter_value == "'impressions'" %} ${cmp_impressions_current}
      {% elsif trend_paired_selector._parameter_value == "'clicks'" %} ${cmp_clicks_current}
      {% elsif trend_paired_selector._parameter_value == "'conversions'" %} ${cmp_conversions_sel_current}
      {% elsif trend_paired_selector._parameter_value == "'revenue'" %} ${cmp_revenue_sel_current}
      {% elsif trend_paired_selector._parameter_value == "'ctr'" %} ${cmp_ctr_current}
      {% elsif trend_paired_selector._parameter_value == "'cpc'" %} ${cmp_cpc_current}
      {% elsif trend_paired_selector._parameter_value == "'cpm'" %} ${cmp_cpm_current}
      {% elsif trend_paired_selector._parameter_value == "'convrate'" %} ${cmp_convrate_sel_current}
      {% elsif trend_paired_selector._parameter_value == "'roas'" %} ${cmp_roas_sel_current}
      {% elsif trend_paired_selector._parameter_value == "'aov'" %} ${cmp_aov_sel_current}
      {% elsif trend_paired_selector._parameter_value == "'impressionshare'" %} ${cmp_coverage_is_current}
      {% else %} ${cmp_cpa_sel_current}
      {% endif %} ;;
    html:
      {% if value == null %}&#8709;
      {% elsif trend_paired_selector._parameter_value == "'spend'"
         or trend_paired_selector._parameter_value == "'revenue'" %}
        {% if value >= 1000000 or value <= -1000000 %}&#36;{{ value | divided_by: 1000000.0 | round: 1 }}M{% elsif value >= 1000 or value <= -1000 %}&#36;{{ value | divided_by: 1000.0 | round: 0 }}K{% else %}&#36;{{ value | round: 0 }}{% endif %}
      {% elsif trend_paired_selector._parameter_value == "'impressions'"
         or trend_paired_selector._parameter_value == "'clicks'"
         or trend_paired_selector._parameter_value == "'conversions'" %}
        {% if value >= 1000000 or value <= -1000000 %}{{ value | divided_by: 1000000.0 | round: 2 }}M{% elsif value >= 1000 or value <= -1000 %}{{ value | divided_by: 1000.0 | round: 1 }}K{% else %}{{ value | round: 0 }}{% endif %}
      {% elsif trend_paired_selector._parameter_value == "'ctr'"
         or trend_paired_selector._parameter_value == "'convrate'" %}
        {{ value | times: 100 | round: 2 }}%
      {% elsif trend_paired_selector._parameter_value == "'impressionshare'" %}
        {{ value | times: 100 | round: 1 }}%
      {% else %}&#36;{{ value | round: 2 }}
      {% endif %} ;;
    drill_fields: []

    link: { label: "Drill By Campaign"  url: "@{DRILL_BY_CAMPAIGN}" }
    link: { label: "Drill By Ad Group"  url: "@{DRILL_BY_AD_GROUP}" }
    link: { label: "Drill By Keyword"  url: "@{DRILL_BY_KEYWORD}" }
    link: { label: "Drill By Search Term"  url: "@{DRILL_BY_SEARCH_TERM}" }
    link: { label: "Drill By Device"  url: "@{DRILL_BY_DEVICE}" }
    link: { label: "Drill By Day"  url: "@{DRILL_BY_DAY}" }
    link: { label: "Drill By Week"  url: "@{DRILL_BY_WEEK}" }
  }

  measure: trend_paired_prior {
    group_label: "Search V2"
    label: "Paired Comparison"
    description: "Trend paired metric over the comparison window."
    type: number
    sql:
      {% if trend_paired_selector._parameter_value == "'none'" %} NULL
      {% elsif trend_paired_selector._parameter_value == "'spend'" %} ${cmp_cost_prior}
      {% elsif trend_paired_selector._parameter_value == "'impressions'" %} ${cmp_impressions_prior}
      {% elsif trend_paired_selector._parameter_value == "'clicks'" %} ${cmp_clicks_prior}
      {% elsif trend_paired_selector._parameter_value == "'conversions'" %} ${cmp_conversions_sel_prior}
      {% elsif trend_paired_selector._parameter_value == "'revenue'" %} ${cmp_revenue_sel_prior}
      {% elsif trend_paired_selector._parameter_value == "'ctr'" %} ${cmp_ctr_prior}
      {% elsif trend_paired_selector._parameter_value == "'cpc'" %} ${cmp_cpc_prior}
      {% elsif trend_paired_selector._parameter_value == "'cpm'" %} ${cmp_cpm_prior}
      {% elsif trend_paired_selector._parameter_value == "'convrate'" %} ${cmp_convrate_sel_prior}
      {% elsif trend_paired_selector._parameter_value == "'roas'" %} ${cmp_roas_sel_prior}
      {% elsif trend_paired_selector._parameter_value == "'aov'" %} ${cmp_aov_sel_prior}
      {% elsif trend_paired_selector._parameter_value == "'impressionshare'" %} ${cmp_coverage_is_prior}
      {% else %} ${cmp_cpa_sel_prior}
      {% endif %} ;;
    html:
      {% if value == null %}&#8709;
      {% elsif trend_paired_selector._parameter_value == "'spend'"
         or trend_paired_selector._parameter_value == "'revenue'" %}
        {% if value >= 1000000 or value <= -1000000 %}&#36;{{ value | divided_by: 1000000.0 | round: 1 }}M{% elsif value >= 1000 or value <= -1000 %}&#36;{{ value | divided_by: 1000.0 | round: 0 }}K{% else %}&#36;{{ value | round: 0 }}{% endif %}
      {% elsif trend_paired_selector._parameter_value == "'impressions'"
         or trend_paired_selector._parameter_value == "'clicks'"
         or trend_paired_selector._parameter_value == "'conversions'" %}
        {% if value >= 1000000 or value <= -1000000 %}{{ value | divided_by: 1000000.0 | round: 2 }}M{% elsif value >= 1000 or value <= -1000 %}{{ value | divided_by: 1000.0 | round: 1 }}K{% else %}{{ value | round: 0 }}{% endif %}
      {% elsif trend_paired_selector._parameter_value == "'ctr'"
         or trend_paired_selector._parameter_value == "'convrate'" %}
        {{ value | times: 100 | round: 2 }}%
      {% elsif trend_paired_selector._parameter_value == "'impressionshare'" %}
        {{ value | times: 100 | round: 1 }}%
      {% else %}&#36;{{ value | round: 2 }}
      {% endif %} ;;
    drill_fields: []

    link: { label: "Drill By Campaign"  url: "@{DRILL_BY_CAMPAIGN}" }
    link: { label: "Drill By Ad Group"  url: "@{DRILL_BY_AD_GROUP}" }
    link: { label: "Drill By Keyword"  url: "@{DRILL_BY_KEYWORD}" }
    link: { label: "Drill By Search Term"  url: "@{DRILL_BY_SEARCH_TERM}" }
    link: { label: "Drill By Device"  url: "@{DRILL_BY_DEVICE}" }
    link: { label: "Drill By Day"  url: "@{DRILL_BY_DAY}" }
    link: { label: "Drill By Week"  url: "@{DRILL_BY_WEEK}" }
  }

  # Coverage answers a narrower question than the portfolio tiles, so it takes
  # its own selector instead of flex_metric_selector's fifteen measures. All
  # three are shares of eligible demand, which is why the chart can plot the
  # chosen one as a single line.
  parameter: coverage_metric_selector {
    group_label: "Dashboard Controls"
    label: "Metric"
    description: "Which coverage share the Search coverage tiles report."
    type: string
    default_value: "impressionshare"
    allowed_value: { label: "Search Impr. Share" value: "impressionshare" }
    allowed_value: { label: "Lost IS (Rank)"     value: "lostisrank" }
    allowed_value: { label: "Lost IS (Budget)"   value: "lostisbudget" }
    allowed_value: { label: "Click Share"        value: "clickshare" }
  }

  measure: coverage_metric_plain {
    group_label: "Search V2"
    label_from_parameter: coverage_metric_selector
    description: "Selected coverage share over a single period, for the weekly trend."
    type: number
    value_format_name: percent_1
    sql:
      {% if coverage_metric_selector._parameter_value == "'lostisrank'" %} ${coverage_lost_is_rank}
      {% elsif coverage_metric_selector._parameter_value == "'lostisbudget'" %} ${coverage_lost_is_budget}
      {% elsif coverage_metric_selector._parameter_value == "'clickshare'" %} ${click_share}
      {% else %} ${coverage_impression_share}
      {% endif %} ;;
  }

  measure: coverage_metric_current {
    group_label: "Search V2"
    label_from_parameter: coverage_metric_selector
    description: "Selected coverage share over the current comparison window."
    type: number
    value_format_name: percent_1
    sql:
      {% if coverage_metric_selector._parameter_value == "'lostisrank'" %} ${cmp_coverage_rank_current}
      {% elsif coverage_metric_selector._parameter_value == "'lostisbudget'" %} ${cmp_coverage_budget_current}
      {% elsif coverage_metric_selector._parameter_value == "'clickshare'" %} ${cmp_click_share_current}
      {% else %} ${cmp_coverage_is_current}
      {% endif %} ;;
  }

  measure: coverage_metric_prior {
    group_label: "Search V2"
    label: "Comparison"
    description: "Selected coverage share over the comparison window."
    type: number
    value_format_name: percent_1
    sql:
      {% if coverage_metric_selector._parameter_value == "'lostisrank'" %} ${cmp_coverage_rank_prior}
      {% elsif coverage_metric_selector._parameter_value == "'lostisbudget'" %} ${cmp_coverage_budget_prior}
      {% elsif coverage_metric_selector._parameter_value == "'clickshare'" %} ${cmp_click_share_prior}
      {% else %} ${cmp_coverage_is_prior}
      {% endif %} ;;
  }

  measure: coverage_metric_delta_pct {
    group_label: "Search V2"
    label: "Vs Comparison"
    description: "Percent change of the selected coverage share against the comparison window."
    type: number
    value_format_name: percent_1
    sql: (${coverage_metric_current} - ${coverage_metric_prior}) / NULLIF(${coverage_metric_prior}, 0) ;;
  }

  # The scorecards read a change as a worded pill rather than a bare percent.
  # These carry the same wording and thresholds into the tables beside it.
  measure: coverage_metric_change {
    group_label: "Search V2"
    label: "Change"
    description: "The coverage change stated in words, on the scorecards' thresholds."
    type: number
    sql: ${coverage_metric_delta_pct} ;;
    html:
      {% if value == null %}&#8709;
      {% elsif value >= 0.10 %}<span style="display:inline-flex;align-items:center;gap:5px;border-radius:999px;padding:1px 9px;font-size:11px;font-weight:600;border:1px solid;color:#8A4B00;background:#FDF1E1;border-color:#F0CF9F"><i style="width:7px;height:7px;border-radius:50%;background:#D9822B;display:inline-block;"></i>Material increase</span>
      {% elsif value <= -0.10 %}<span style="display:inline-flex;align-items:center;gap:5px;border-radius:999px;padding:1px 9px;font-size:11px;font-weight:600;border:1px solid;color:#8A4B00;background:#FDF1E1;border-color:#F0CF9F"><i style="width:7px;height:7px;border-radius:50%;background:#D9822B;display:inline-block;"></i>Material decline</span>
      {% elsif value >= 0.02 %}<span style="display:inline-flex;align-items:center;gap:5px;border-radius:999px;padding:1px 9px;font-size:11px;font-weight:600;border:1px solid;color:#534F4B;background:#F5F4F3;border-color:#D7D2CE"><i style="width:7px;height:7px;border-radius:50%;background:#716B65;display:inline-block;"></i>Increased</span>
      {% elsif value <= -0.02 %}<span style="display:inline-flex;align-items:center;gap:5px;border-radius:999px;padding:1px 9px;font-size:11px;font-weight:600;border:1px solid;color:#534F4B;background:#F5F4F3;border-color:#D7D2CE"><i style="width:7px;height:7px;border-radius:50%;background:#716B65;display:inline-block;"></i>Decreased</span>
      {% else %}<span style="display:inline-flex;align-items:center;gap:5px;border-radius:999px;padding:1px 9px;font-size:11px;font-weight:600;border:1px solid;color:#716B65;background:#F5F4F3;border-color:#D7D2CE"><i style="width:7px;height:7px;border-radius:50%;background:#C3BCB5;display:inline-block;"></i>Stable</span>
      {% endif %} ;;
  }

  measure: flex_metric_change {
    group_label: "Search V2"
    label: "Change"
    description: "The selected measure's change stated in words, on the scorecards' thresholds."
    type: number
    sql: ${flex_metric_delta_pct} ;;
    html:
      {% if value == null %}&#8709;
      {% elsif value >= 0.10 %}<span style="display:inline-flex;align-items:center;gap:5px;border-radius:999px;padding:1px 9px;font-size:11px;font-weight:600;border:1px solid;color:#8A4B00;background:#FDF1E1;border-color:#F0CF9F"><i style="width:7px;height:7px;border-radius:50%;background:#D9822B;display:inline-block;"></i>Material increase</span>
      {% elsif value <= -0.10 %}<span style="display:inline-flex;align-items:center;gap:5px;border-radius:999px;padding:1px 9px;font-size:11px;font-weight:600;border:1px solid;color:#8A4B00;background:#FDF1E1;border-color:#F0CF9F"><i style="width:7px;height:7px;border-radius:50%;background:#D9822B;display:inline-block;"></i>Material decline</span>
      {% elsif value >= 0.02 %}<span style="display:inline-flex;align-items:center;gap:5px;border-radius:999px;padding:1px 9px;font-size:11px;font-weight:600;border:1px solid;color:#534F4B;background:#F5F4F3;border-color:#D7D2CE"><i style="width:7px;height:7px;border-radius:50%;background:#716B65;display:inline-block;"></i>Increased</span>
      {% elsif value <= -0.02 %}<span style="display:inline-flex;align-items:center;gap:5px;border-radius:999px;padding:1px 9px;font-size:11px;font-weight:600;border:1px solid;color:#534F4B;background:#F5F4F3;border-color:#D7D2CE"><i style="width:7px;height:7px;border-radius:50%;background:#716B65;display:inline-block;"></i>Decreased</span>
      {% else %}<span style="display:inline-flex;align-items:center;gap:5px;border-radius:999px;padding:1px 9px;font-size:11px;font-weight:600;border:1px solid;color:#716B65;background:#F5F4F3;border-color:#D7D2CE"><i style="width:7px;height:7px;border-radius:50%;background:#C3BCB5;display:inline-block;"></i>Stable</span>
      {% endif %} ;;
  }

  # v3 sets the page question on its own surface, left aligned. v2 reads the
  # plain cmp_window_caption_overview and is unaffected by the styling here.
  dimension: cmp_window_caption_overview_boxed {
    group_label: "Search V2"
    label: "Overview Question With Window Dates, Boxed"
    description: "The Performance Overview question and window dates, on a surface of their own."
    type: string
    sql: ${cmp_window_caption} ;;
    html:
      <div style="display:flex;align-items:center;height:100%;
                  font-family:'Inter Tight',Inter,Roboto,Arial,sans-serif;">
        <div style="width:100%;height:100%;box-sizing:border-box;display:flex;align-items:center;text-align:left;background:#F5F4F3;border-radius:8px;padding:8px 14px;
                    font-size:12.5px;color:#534F4B;white-space:nowrap;">
          What is recent Paid Search performance, and what changed? {{ value }}
        </div>
      </div> ;;
  }

  dimension: cmp_window_caption_pacing_boxed {
    group_label: "Search V2"
    label: "Pacing Window Dates, Boxed"
    description: "The pacing window wording and dates, on a surface of their own, matching the Overview caption."
    type: string
    sql: ${cmp_window_caption} ;;
    html:
      <div style="display:flex;align-items:center;height:100%;
                  font-family:'Inter Tight',Inter,Roboto,Arial,sans-serif;">
        <div style="width:100%;height:100%;box-sizing:border-box;display:flex;align-items:center;text-align:left;background:#F5F4F3;border-radius:8px;padding:8px 14px;
                    font-size:12.5px;color:#534F4B;white-space:nowrap;">
          Current window vs comparison window. {{ value }}
        </div>
      </div> ;;
  }

  dimension: cmp_aligned_date_raw {
    hidden: yes
    type: date
    sql: DATEADD('day', ${cmp_day_index} - 1, ${cmp_current_start}::DATE) ;;
  }

  # A comparison row's own date belongs to the prior window, so plotting it
  # would stretch the axis across both windows. This reports every row under
  # the CURRENT window's date for its offset, which is what "aligned by
  # position" means: day 1 of either window shares one x value. Pivot
  # cmp_window_label over this to get the two series under real dates.
  dimension: cmp_aligned_date {
    group_label: "Search V2"
    label: "Date"
    label_from_parameter: date_granularity
    description: "The current window's date at this row's offset in its own window, bucketed at the chosen granularity."
    type: string
    sql:
      {% if date_granularity._parameter_value == "'day'" %}
        ${cmp_aligned_date_raw}
      {% elsif date_granularity._parameter_value == "'week'" %}
        DATE_TRUNC('week', ${cmp_aligned_date_raw})
      {% elsif date_granularity._parameter_value == "'month'" %}
        DATE_TRUNC('month', ${cmp_aligned_date_raw})
      {% elsif date_granularity._parameter_value == "'quarter'" %}
        DATE_TRUNC('quarter', ${cmp_aligned_date_raw})
      {% else %}
        TO_CHAR(DATE_TRUNC('year', ${cmp_aligned_date_raw}), 'YYYY')
      {% endif %} ;;
  }

  dimension: cmp_window_caption {
    group_label: "Search V2"
    label: "Window Dates"
    description: "The current window, the comparison wording and the comparison window, for the caption beside a page title."
    type: string
    sql: TO_CHAR(${cmp_current_start}, 'MON DD, YYYY') || ' to ' || TO_CHAR(${cmp_current_end}, 'MON DD, YYYY')
      {% if comparison_mode._parameter_value == "'none'" %}
      {% else %}
        || ' vs '
        {% if comparison_window._parameter_value == "'r7'" %} || 'the previous 7 days'
        {% elsif comparison_window._parameter_value == "'r28'" %} || 'the previous 28 days'
        {% elsif comparison_window._parameter_value == "'r91'" %} || 'the previous 91 days'
        {% elsif comparison_window._parameter_value == "'mtd'" %} || 'the month before'
        {% elsif comparison_window._parameter_value == "'qtd'" %} || 'the quarter before'
        {% elsif comparison_window._parameter_value == "'ytd'" %} || 'the year before'
        {% elsif comparison_mode._parameter_value == "'py'" %} || 'the same period last year'
        {% else %} || 'previous period'
        {% endif %}
        || ' (' || TO_CHAR(${cmp_prior_start}, 'MON DD, YYYY') || ' to ' || TO_CHAR(${cmp_prior_end}, 'MON DD, YYYY') || ')'
      {% endif %} ;;
    html:
      <div style="font-family:'Inter Tight',Inter,-apple-system,Roboto,Arial,sans-serif;
                  font-size:11.5px;color:#716B65;text-align:left;line-height:1.4;
                  display:flex;align-items:center;height:100%;white-space:nowrap;">
        {{ value }}
      </div> ;;
  }

  # The Overview's caption leads with the page's question; Pacing's caption
  # carries its own title and wants the dates alone. Same dates either way,
  # so this borrows the SQL rather than restating it.
  dimension: cmp_window_caption_overview {
    group_label: "Search V2"
    label: "Window Dates With The Overview Question"
    description: "The Performance Overview page question followed by the window dates, for the caption beside the page title."
    type: string
    sql: ${cmp_window_caption} ;;
    html:
      <div style="font-family:'Inter Tight',Inter,-apple-system,Roboto,Arial,sans-serif;
                  font-size:11.5px;color:#716B65;text-align:left;line-height:1.4;
                  display:flex;align-items:center;height:100%;white-space:nowrap;">
        What is recent Paid Search performance, and what changed? {{ value }}
      </div> ;;
  }

  # --------------------------------------------------------------------------
  # Windowed base measures. Everything selectable is built out of these.
  # --------------------------------------------------------------------------

  measure: cmp_impressions_current {
    hidden: yes
    type: sum
    sql: ${impressions} ;;
    filters: [in_cmp_current: "yes"]
  }

  measure: cmp_impressions_prior {
    hidden: yes
    type: sum
    sql: ${impressions} ;;
    filters: [in_cmp_prior: "yes"]
  }
  measure: cmp_search_impressions_current {
    hidden: yes
    type: sum
    sql: ${impressions} ;;
    filters: [in_cmp_current: "yes", media_channel: "Paid Search"]
  }
  measure: cmp_search_impressions_prior {
    hidden: yes
    type: sum
    sql: ${impressions} ;;
    filters: [in_cmp_prior: "yes", media_channel: "Paid Search"]
  }


  measure: cmp_clicks_current {
    hidden: yes
    type: sum
    sql: ${clicks} ;;
    filters: [in_cmp_current: "yes"]
  }

  measure: cmp_clicks_prior {
    hidden: yes
    type: sum
    sql: ${clicks} ;;
    filters: [in_cmp_prior: "yes"]
  }
  measure: cmp_search_clicks_current {
    hidden: yes
    type: sum
    sql: ${clicks} ;;
    filters: [in_cmp_current: "yes", media_channel: "Paid Search"]
  }
  measure: cmp_search_clicks_prior {
    hidden: yes
    type: sum
    sql: ${clicks} ;;
    filters: [in_cmp_prior: "yes", media_channel: "Paid Search"]
  }


  measure: cmp_cost_current {
    hidden: yes
    type: sum
    sql: ${cost} ;;
    filters: [in_cmp_current: "yes"]
  }

  measure: cmp_cost_prior {
    hidden: yes
    type: sum
    sql: ${cost} ;;
    filters: [in_cmp_prior: "yes"]
  }

  measure: cmp_conversions_current {
    hidden: yes
    type: sum
    sql: ${total_conversions} ;;
    filters: [in_cmp_current: "yes"]
  }

  measure: cmp_conversions_prior {
    hidden: yes
    type: sum
    sql: ${total_conversions} ;;
    filters: [in_cmp_prior: "yes"]
  }

  measure: cmp_revenue_current {
    hidden: yes
    type: sum
    sql: ${revenue} ;;
    filters: [in_cmp_current: "yes"]
  }

  measure: cmp_revenue_prior {
    hidden: yes
    type: sum
    sql: ${revenue} ;;
    filters: [in_cmp_prior: "yes"]
  }

  measure: cmp_available_impressions_current {
    hidden: yes
    type: sum
    sql: ${available_impressions} ;;
    filters: [in_cmp_current: "yes"]
  }

  measure: cmp_available_impressions_prior {
    hidden: yes
    type: sum
    sql: ${available_impressions} ;;
    filters: [in_cmp_prior: "yes"]
  }

  measure: cmp_available_clicks_current {
    hidden: yes
    type: sum
    sql: ${available_clicks} ;;
    filters: [in_cmp_current: "yes"]
  }

  measure: cmp_available_clicks_prior {
    hidden: yes
    type: sum
    sql: ${available_clicks} ;;
    filters: [in_cmp_prior: "yes"]
  }

  measure: cmp_lost_rank_current {
    hidden: yes
    type: sum
    sql: ${search_impressions_lost_to_rank} ;;
    filters: [in_cmp_current: "yes"]
  }

  measure: cmp_lost_rank_prior {
    hidden: yes
    type: sum
    sql: ${search_impressions_lost_to_rank} ;;
    filters: [in_cmp_prior: "yes"]
  }

  measure: cmp_lost_budget_current {
    hidden: yes
    type: sum
    sql: ${search_impressions_lost_to_budget} ;;
    filters: [in_cmp_current: "yes"]
  }

  measure: cmp_lost_budget_prior {
    hidden: yes
    type: sum
    sql: ${search_impressions_lost_to_budget} ;;
    filters: [in_cmp_prior: "yes"]
  }

  measure: cmp_ctr_current {
    hidden: yes
    type: number
    sql: ${cmp_clicks_current} / NULLIF(${cmp_impressions_current}, 0) ;;
  }

  measure: cmp_ctr_prior {
    hidden: yes
    type: number
    sql: ${cmp_clicks_prior} / NULLIF(${cmp_impressions_prior}, 0) ;;
  }

  measure: cmp_cpc_current {
    hidden: yes
    type: number
    sql: ${cmp_cost_current} / NULLIF(${cmp_clicks_current}, 0) ;;
  }

  measure: cmp_cpc_prior {
    hidden: yes
    type: number
    sql: ${cmp_cost_prior} / NULLIF(${cmp_clicks_prior}, 0) ;;
  }

  # CPM is cost over impressions, so it takes the unfiltered sides of the
  # window the way CPC does — Selected Conversion has no bearing on either.
  measure: cmp_cpm_current {
    hidden: yes
    type: number
    sql: 1000 * ${cmp_cost_current} / NULLIF(${cmp_impressions_current}, 0) ;;
  }

  measure: cmp_cpm_prior {
    hidden: yes
    type: number
    sql: 1000 * ${cmp_cost_prior} / NULLIF(${cmp_impressions_prior}, 0) ;;
  }

  # View-through conversions are not filtered by Selected Conversion. Google
  # carries them only on Keyword rows (Conversion_Type "Keyword Metrics", not a
  # real conversion); Microsoft Ads on its Keyword rows; Facebook, LinkedIn,
  # Reddit and DV360 on their AdGroup conversion rows. So on the v3 tiles,
  # which pin granularity to AdGroup, only the social and programmatic
  # publishers contribute.
  measure: cmp_view_through_conversions_current {
    hidden: yes
    type: sum
    sql: ${view_through_conversions} ;;
    filters: [in_cmp_current: "yes"]
  }

  measure: cmp_view_through_conversions_prior {
    hidden: yes
    type: sum
    sql: ${view_through_conversions} ;;
    filters: [in_cmp_prior: "yes"]
  }

  measure: cmp_convrate_current {
    hidden: yes
    type: number
    sql: ${cmp_conversions_current} / NULLIF(${cmp_clicks_current}, 0) ;;
  }

  measure: cmp_convrate_prior {
    hidden: yes
    type: number
    sql: ${cmp_conversions_prior} / NULLIF(${cmp_clicks_prior}, 0) ;;
  }

  measure: cmp_cpa_current {
    hidden: yes
    type: number
    sql: ${cmp_cost_current} / NULLIF(${cmp_conversions_current}, 0) ;;
  }

  measure: cmp_cpa_prior {
    hidden: yes
    type: number
    sql: ${cmp_cost_prior} / NULLIF(${cmp_conversions_prior}, 0) ;;
  }

  measure: cmp_roas_current {
    hidden: yes
    type: number
    sql: ${cmp_revenue_current} / NULLIF(${cmp_cost_current}, 0) ;;
  }

  measure: cmp_roas_prior {
    hidden: yes
    type: number
    sql: ${cmp_revenue_prior} / NULLIF(${cmp_cost_prior}, 0) ;;
  }

  measure: cmp_aov_current {
    hidden: yes
    type: number
    sql: ${cmp_revenue_current} / NULLIF(${cmp_conversions_current}, 0) ;;
  }

  measure: cmp_aov_prior {
    hidden: yes
    type: number
    sql: ${cmp_revenue_prior} / NULLIF(${cmp_conversions_prior}, 0) ;;
  }

  measure: cmp_impression_share_current {
    hidden: yes
    type: number
    sql: ${cmp_search_impressions_current} / NULLIF(${cmp_available_impressions_current}, 0) ;;
  }

  measure: cmp_impression_share_prior {
    hidden: yes
    type: number
    sql: ${cmp_search_impressions_prior} / NULLIF(${cmp_available_impressions_prior}, 0) ;;
  }

  measure: cmp_coverage_base_current {
    hidden: yes
    type: number
    sql: ${cmp_search_impressions_current} + ${cmp_lost_rank_current} + ${cmp_lost_budget_current} ;;
  }

  measure: cmp_coverage_base_prior {
    hidden: yes
    type: number
    sql: ${cmp_search_impressions_prior} + ${cmp_lost_rank_prior} + ${cmp_lost_budget_prior} ;;
  }

  measure: cmp_coverage_is_current {
    hidden: yes
    type: number
    sql: ${cmp_search_impressions_current} / NULLIF(${cmp_coverage_base_current}, 0) ;;
  }

  measure: cmp_coverage_is_prior {
    hidden: yes
    type: number
    sql: ${cmp_search_impressions_prior} / NULLIF(${cmp_coverage_base_prior}, 0) ;;
  }

  measure: cmp_coverage_rank_current {
    hidden: yes
    type: number
    sql: ${cmp_lost_rank_current} / NULLIF(${cmp_coverage_base_current}, 0) ;;
  }

  measure: cmp_coverage_rank_prior {
    hidden: yes
    type: number
    sql: ${cmp_lost_rank_prior} / NULLIF(${cmp_coverage_base_prior}, 0) ;;
  }

  measure: cmp_coverage_budget_current {
    hidden: yes
    type: number
    sql: ${cmp_lost_budget_current} / NULLIF(${cmp_coverage_base_current}, 0) ;;
  }

  measure: cmp_coverage_budget_prior {
    hidden: yes
    type: number
    sql: ${cmp_lost_budget_prior} / NULLIF(${cmp_coverage_base_prior}, 0) ;;
  }

  measure: cmp_click_share_current {
    hidden: yes
    type: number
    sql: ${cmp_search_clicks_current} / NULLIF(${cmp_available_clicks_current}, 0) ;;
  }

  measure: cmp_click_share_prior {
    hidden: yes
    type: number
    sql: ${cmp_search_clicks_prior} / NULLIF(${cmp_available_clicks_prior}, 0) ;;
  }

  measure: cmp_lost_is_rank_pct_current {
    hidden: yes
    type: number
    sql: ${cmp_lost_rank_current} / NULLIF(${cmp_available_impressions_current}, 0) ;;
  }

  measure: cmp_lost_is_rank_pct_prior {
    hidden: yes
    type: number
    sql: ${cmp_lost_rank_prior} / NULLIF(${cmp_available_impressions_prior}, 0) ;;
  }

  measure: cmp_lost_is_budget_pct_current {
    hidden: yes
    type: number
    sql: ${cmp_lost_budget_current} / NULLIF(${cmp_available_impressions_current}, 0) ;;
  }

  measure: cmp_lost_is_budget_pct_prior {
    hidden: yes
    type: number
    sql: ${cmp_lost_budget_prior} / NULLIF(${cmp_available_impressions_prior}, 0) ;;
  }

  # --------------------------------------------------------------------------
  # The flexible metric selector: one parameter, one trio of measures, reused
  # by every "View controls" strip in the prototype. Each tile listens its own
  # dashboard filter into `flex_metric_selector`, so each tile picks its own
  # metric independently.
  # --------------------------------------------------------------------------

  parameter: flex_metric_selector {
    group_label: "Dashboard Controls"
    label: "Measure"
    description: "Measure shown by the tables and charts that carry a 'Measure' view control."
    type: string
    default_value: "spend"
    allowed_value: { label: "Impressions"        value: "impressions" }
    allowed_value: { label: "Clicks"             value: "clicks" }
    allowed_value: { label: "Spend"              value: "spend" }
    allowed_value: { label: "CTR"                value: "ctr" }
    allowed_value: { label: "CPC"                value: "cpc" }
    allowed_value: { label: "CPM"                value: "cpm" }
    allowed_value: { label: "Conversions"        value: "conversions" }
    allowed_value: { label: "View-Through Conv." value: "vtc" }
    allowed_value: { label: "Conv. Rate"         value: "convrate" }
    allowed_value: { label: "CPA"                value: "cpa" }
    allowed_value: { label: "Revenue"            value: "revenue" }
    allowed_value: { label: "ROAS"               value: "roas" }
    allowed_value: { label: "Value / Conv."      value: "aov" }
    allowed_value: { label: "Search Impr. Share" value: "impressionshare" }
  }

  measure: flex_metric {
    group_label: "Search V2"
    label_from_parameter: flex_metric_selector
    description: "Selected measure over the current comparison window."
    type: number
    sql:
      {% if flex_metric_selector._parameter_value == "'spend'" %} ${cmp_cost_current}
      {% elsif flex_metric_selector._parameter_value == "'impressions'" %} ${cmp_impressions_current}
      {% elsif flex_metric_selector._parameter_value == "'clicks'" %} ${cmp_clicks_current}
      {% elsif flex_metric_selector._parameter_value == "'conversions'" %} ${cmp_conversions_sel_current}
      {% elsif flex_metric_selector._parameter_value == "'vtc'" %} ${cmp_view_through_conversions_current}
      {% elsif flex_metric_selector._parameter_value == "'revenue'" %} ${cmp_revenue_sel_current}
      {% elsif flex_metric_selector._parameter_value == "'ctr'" %} ${cmp_ctr_current}
      {% elsif flex_metric_selector._parameter_value == "'cpc'" %} ${cmp_cpc_current}
      {% elsif flex_metric_selector._parameter_value == "'cpm'" %} ${cmp_cpm_current}
      {% elsif flex_metric_selector._parameter_value == "'convrate'" %} ${cmp_convrate_sel_current}
      {% elsif flex_metric_selector._parameter_value == "'cpa'" %} ${cmp_cpa_sel_current}
      {% elsif flex_metric_selector._parameter_value == "'roas'" %} ${cmp_roas_sel_current}
      {% elsif flex_metric_selector._parameter_value == "'aov'" %} ${cmp_aov_sel_current}
      {% elsif flex_metric_selector._parameter_value == "'impressionshare'" %} ${cmp_coverage_is_current}
      {% elsif flex_metric_selector._parameter_value == "'lostisrank'" %} ${cmp_coverage_rank_current}
      {% elsif flex_metric_selector._parameter_value == "'lostisbudget'" %} ${cmp_coverage_budget_current}
      {% else %} ${cmp_click_share_current}
      {% endif %} ;;
    html:
      {% if value == null %}&#8709;
      {% elsif flex_metric_selector._parameter_value == "'spend'"
         or flex_metric_selector._parameter_value == "'revenue'" %}
        {% if value >= 1000000000 or value <= -1000000000 %}&#36;{{ value | divided_by: 1000000000.0 | round: 2 }}B{% elsif value >= 1000000 or value <= -1000000 %}&#36;{{ value | divided_by: 1000000.0 | round: 1 }}M{% elsif value >= 1000 or value <= -1000 %}&#36;{{ value | divided_by: 1000.0 | round: 0 }}K{% else %}&#36;{{ value | round: 0 }}{% endif %}
      {% elsif flex_metric_selector._parameter_value == "'cpc'" or flex_metric_selector._parameter_value == "'cpm'"
         or flex_metric_selector._parameter_value == "'cpa'"
         or flex_metric_selector._parameter_value == "'aov'" %}
        &#36;{{ value | round: 2 }}
      {% elsif flex_metric_selector._parameter_value == "'impressions'"
         or flex_metric_selector._parameter_value == "'clicks'"
         or flex_metric_selector._parameter_value == "'conversions'" or flex_metric_selector._parameter_value == "'vtc'" %}
        {% if value >= 1000000000 or value <= -1000000000 %}{{ value | divided_by: 1000000000.0 | round: 2 }}B{% elsif value >= 1000000 or value <= -1000000 %}{{ value | divided_by: 1000000.0 | round: 2 }}M{% elsif value >= 10000 or value <= -10000 %}{{ value | divided_by: 1000.0 | round: 0 }}K{% elsif value >= 1000 or value <= -1000 %}{{ value | divided_by: 1000.0 | round: 1 }}K{% else %}{{ value | round: 0 }}{% endif %}
      {% elsif flex_metric_selector._parameter_value == "'impressionshare'"
         or flex_metric_selector._parameter_value == "'lostisrank'"
         or flex_metric_selector._parameter_value == "'lostisbudget'"
         or flex_metric_selector._parameter_value == "'clickshare'" %}
        {{ value | times: 100 | round: 1 }}%
      {% elsif flex_metric_selector._parameter_value == "'ctr'"
         or flex_metric_selector._parameter_value == "'convrate'" %}
        {{ value | times: 100 | round: 2 }}%
      {% elsif flex_metric_selector._parameter_value == "'roas'" %}
        &#36;{{ value | round: 2 }}
      {% else %}
        {{ rendered_value }}
      {% endif %} ;;
  }

  measure: flex_metric_prior {
    group_label: "Search V2"
    label: "Comparison"
    description: "Selected measure over the comparison window."
    type: number
    sql:
      {% if flex_metric_selector._parameter_value == "'spend'" %} ${cmp_cost_prior}
      {% elsif flex_metric_selector._parameter_value == "'impressions'" %} ${cmp_impressions_prior}
      {% elsif flex_metric_selector._parameter_value == "'clicks'" %} ${cmp_clicks_prior}
      {% elsif flex_metric_selector._parameter_value == "'conversions'" %} ${cmp_conversions_sel_prior}
      {% elsif flex_metric_selector._parameter_value == "'vtc'" %} ${cmp_view_through_conversions_prior}
      {% elsif flex_metric_selector._parameter_value == "'revenue'" %} ${cmp_revenue_sel_prior}
      {% elsif flex_metric_selector._parameter_value == "'ctr'" %} ${cmp_ctr_prior}
      {% elsif flex_metric_selector._parameter_value == "'cpc'" %} ${cmp_cpc_prior}
      {% elsif flex_metric_selector._parameter_value == "'cpm'" %} ${cmp_cpm_prior}
      {% elsif flex_metric_selector._parameter_value == "'convrate'" %} ${cmp_convrate_sel_prior}
      {% elsif flex_metric_selector._parameter_value == "'cpa'" %} ${cmp_cpa_sel_prior}
      {% elsif flex_metric_selector._parameter_value == "'roas'" %} ${cmp_roas_sel_prior}
      {% elsif flex_metric_selector._parameter_value == "'aov'" %} ${cmp_aov_sel_prior}
      {% elsif flex_metric_selector._parameter_value == "'impressionshare'" %} ${cmp_coverage_is_prior}
      {% elsif flex_metric_selector._parameter_value == "'lostisrank'" %} ${cmp_coverage_rank_prior}
      {% elsif flex_metric_selector._parameter_value == "'lostisbudget'" %} ${cmp_coverage_budget_prior}
      {% else %} ${cmp_click_share_prior}
      {% endif %} ;;
    html:
      {% if value == null %}&#8709;
      {% elsif flex_metric_selector._parameter_value == "'spend'"
         or flex_metric_selector._parameter_value == "'revenue'" %}
        {% if value >= 1000000000 or value <= -1000000000 %}&#36;{{ value | divided_by: 1000000000.0 | round: 2 }}B{% elsif value >= 1000000 or value <= -1000000 %}&#36;{{ value | divided_by: 1000000.0 | round: 1 }}M{% elsif value >= 1000 or value <= -1000 %}&#36;{{ value | divided_by: 1000.0 | round: 0 }}K{% else %}&#36;{{ value | round: 0 }}{% endif %}
      {% elsif flex_metric_selector._parameter_value == "'cpc'" or flex_metric_selector._parameter_value == "'cpm'"
         or flex_metric_selector._parameter_value == "'cpa'"
         or flex_metric_selector._parameter_value == "'aov'" %}
        &#36;{{ value | round: 2 }}
      {% elsif flex_metric_selector._parameter_value == "'impressions'"
         or flex_metric_selector._parameter_value == "'clicks'"
         or flex_metric_selector._parameter_value == "'conversions'" or flex_metric_selector._parameter_value == "'vtc'" %}
        {% if value >= 1000000000 or value <= -1000000000 %}{{ value | divided_by: 1000000000.0 | round: 2 }}B{% elsif value >= 1000000 or value <= -1000000 %}{{ value | divided_by: 1000000.0 | round: 2 }}M{% elsif value >= 10000 or value <= -10000 %}{{ value | divided_by: 1000.0 | round: 0 }}K{% elsif value >= 1000 or value <= -1000 %}{{ value | divided_by: 1000.0 | round: 1 }}K{% else %}{{ value | round: 0 }}{% endif %}
      {% elsif flex_metric_selector._parameter_value == "'impressionshare'"
         or flex_metric_selector._parameter_value == "'lostisrank'"
         or flex_metric_selector._parameter_value == "'lostisbudget'"
         or flex_metric_selector._parameter_value == "'clickshare'" %}
        {{ value | times: 100 | round: 1 }}%
      {% elsif flex_metric_selector._parameter_value == "'ctr'"
         or flex_metric_selector._parameter_value == "'convrate'" %}
        {{ value | times: 100 | round: 2 }}%
      {% elsif flex_metric_selector._parameter_value == "'roas'" %}
        &#36;{{ value | round: 2 }}
      {% else %}
        {{ rendered_value }}
      {% endif %} ;;
    drill_fields: []

    link: { label: "Drill By Campaign"  url: "@{DRILL_BY_CAMPAIGN}" }
    link: { label: "Drill By Ad Group"  url: "@{DRILL_BY_AD_GROUP}" }
    link: { label: "Drill By Account"  url: "@{DRILL_BY_ACCOUNT}" }
    link: { label: "Drill By Campaign Type"  url: "@{DRILL_BY_CAMPAIGN_TYPE}" }
    link: { label: "Drill By Publisher"  url: "@{DRILL_BY_PUBLISHER}" }
    link: { label: "Drill By Brand / Non-Brand"  url: "@{DRILL_BY_BRAND}" }
    link: { label: "Drill By Day"  url: "@{DRILL_BY_DAY}" }
    link: { label: "Drill By Week"  url: "@{DRILL_BY_WEEK}" }
    link: { label: "Drill By Keyword"  url: "@{DRILL_BY_KEYWORD}" }
    link: { label: "Drill By Search Term"  url: "@{DRILL_BY_SEARCH_TERM}" }
    link: { label: "Drill By Device"  url: "@{DRILL_BY_DEVICE}" }
  }

  measure: flex_metric_delta_pct {
    group_label: "Search V2"
    label: "Vs Comparison"
    description: "Percent change of the selected measure against the comparison window."
    type: number
    sql:
      {% if flex_metric_selector._parameter_value == "'spend'" %} (${cmp_cost_current} - ${cmp_cost_prior}) / NULLIF(${cmp_cost_prior}, 0)
      {% elsif flex_metric_selector._parameter_value == "'impressions'" %} (${cmp_impressions_current} - ${cmp_impressions_prior}) / NULLIF(${cmp_impressions_prior}, 0)
      {% elsif flex_metric_selector._parameter_value == "'clicks'" %} (${cmp_clicks_current} - ${cmp_clicks_prior}) / NULLIF(${cmp_clicks_prior}, 0)
      {% elsif flex_metric_selector._parameter_value == "'conversions'" %} (${cmp_conversions_sel_current} - ${cmp_conversions_sel_prior}) / NULLIF(${cmp_conversions_sel_prior}, 0)
      {% elsif flex_metric_selector._parameter_value == "'vtc'" %} (${cmp_view_through_conversions_current} - ${cmp_view_through_conversions_prior}) / NULLIF(${cmp_view_through_conversions_prior}, 0)
      {% elsif flex_metric_selector._parameter_value == "'revenue'" %} (${cmp_revenue_sel_current} - ${cmp_revenue_sel_prior}) / NULLIF(${cmp_revenue_sel_prior}, 0)
      {% elsif flex_metric_selector._parameter_value == "'ctr'" %} (${cmp_ctr_current} - ${cmp_ctr_prior}) / NULLIF(${cmp_ctr_prior}, 0)
      {% elsif flex_metric_selector._parameter_value == "'cpc'" %} (${cmp_cpc_current} - ${cmp_cpc_prior}) / NULLIF(${cmp_cpc_prior}, 0)
      {% elsif flex_metric_selector._parameter_value == "'cpm'" %} (${cmp_cpm_current} - ${cmp_cpm_prior}) / NULLIF(${cmp_cpm_prior}, 0)
      {% elsif flex_metric_selector._parameter_value == "'convrate'" %} (${cmp_convrate_sel_current} - ${cmp_convrate_sel_prior}) / NULLIF(${cmp_convrate_sel_prior}, 0)
      {% elsif flex_metric_selector._parameter_value == "'cpa'" %} (${cmp_cpa_sel_current} - ${cmp_cpa_sel_prior}) / NULLIF(${cmp_cpa_sel_prior}, 0)
      {% elsif flex_metric_selector._parameter_value == "'roas'" %} (${cmp_roas_sel_current} - ${cmp_roas_sel_prior}) / NULLIF(${cmp_roas_sel_prior}, 0)
      {% elsif flex_metric_selector._parameter_value == "'aov'" %} (${cmp_aov_sel_current} - ${cmp_aov_sel_prior}) / NULLIF(${cmp_aov_sel_prior}, 0)
      {% elsif flex_metric_selector._parameter_value == "'impressionshare'" %} (${cmp_coverage_is_current} - ${cmp_coverage_is_prior}) / NULLIF(${cmp_coverage_is_prior}, 0)
      {% elsif flex_metric_selector._parameter_value == "'lostisrank'" %} (${cmp_coverage_rank_current} - ${cmp_coverage_rank_prior}) / NULLIF(${cmp_coverage_rank_prior}, 0)
      {% elsif flex_metric_selector._parameter_value == "'lostisbudget'" %} (${cmp_coverage_budget_current} - ${cmp_coverage_budget_prior}) / NULLIF(${cmp_coverage_budget_prior}, 0)
      {% else %} (${cmp_click_share_current} - ${cmp_click_share_prior}) / NULLIF(${cmp_click_share_prior}, 0)
      {% endif %} ;;
    html:
      {% if value == null %}
        &nbsp;
      {% else %}
        {% if value > 0 %}&#9650;{% elsif value < 0 %}&#9660;{% else %}&#9644;{% endif %} {{ value | times: 100 | round: 1 }}%
      {% endif %} ;;
  }

  measure: flex_metric_delta_abs {
    group_label: "Search V2"
    label: "Absolute Change"
    description: "Absolute change of the selected measure against the comparison window."
    type: number
    sql:
      {% if flex_metric_selector._parameter_value == "'spend'" %} ${cmp_cost_current} - ${cmp_cost_prior}
      {% elsif flex_metric_selector._parameter_value == "'impressions'" %} ${cmp_impressions_current} - ${cmp_impressions_prior}
      {% elsif flex_metric_selector._parameter_value == "'clicks'" %} ${cmp_clicks_current} - ${cmp_clicks_prior}
      {% elsif flex_metric_selector._parameter_value == "'conversions'" %} ${cmp_conversions_sel_current} - ${cmp_conversions_sel_prior}
      {% elsif flex_metric_selector._parameter_value == "'vtc'" %} ${cmp_view_through_conversions_current} - ${cmp_view_through_conversions_prior}
      {% elsif flex_metric_selector._parameter_value == "'revenue'" %} ${cmp_revenue_sel_current} - ${cmp_revenue_sel_prior}
      {% elsif flex_metric_selector._parameter_value == "'ctr'" %} ${cmp_ctr_current} - ${cmp_ctr_prior}
      {% elsif flex_metric_selector._parameter_value == "'cpc'" %} ${cmp_cpc_current} - ${cmp_cpc_prior}
      {% elsif flex_metric_selector._parameter_value == "'cpm'" %} ${cmp_cpm_current} - ${cmp_cpm_prior}
      {% elsif flex_metric_selector._parameter_value == "'convrate'" %} ${cmp_convrate_sel_current} - ${cmp_convrate_sel_prior}
      {% elsif flex_metric_selector._parameter_value == "'cpa'" %} ${cmp_cpa_sel_current} - ${cmp_cpa_sel_prior}
      {% elsif flex_metric_selector._parameter_value == "'roas'" %} ${cmp_roas_sel_current} - ${cmp_roas_sel_prior}
      {% elsif flex_metric_selector._parameter_value == "'aov'" %} ${cmp_aov_sel_current} - ${cmp_aov_sel_prior}
      {% elsif flex_metric_selector._parameter_value == "'impressionshare'" %} ${cmp_coverage_is_current} - ${cmp_coverage_is_prior}
      {% elsif flex_metric_selector._parameter_value == "'lostisrank'" %} ${cmp_coverage_rank_current} - ${cmp_coverage_rank_prior}
      {% elsif flex_metric_selector._parameter_value == "'lostisbudget'" %} ${cmp_coverage_budget_current} - ${cmp_coverage_budget_prior}
      {% else %} ${cmp_click_share_current} - ${cmp_click_share_prior}
      {% endif %} ;;
    html:
      {% if value == null %}&#8709;
      {% elsif flex_metric_selector._parameter_value == "'spend'"
         or flex_metric_selector._parameter_value == "'revenue'" %}
        {% if value >= 1000000000 or value <= -1000000000 %}&#36;{{ value | divided_by: 1000000000.0 | round: 2 }}B{% elsif value >= 1000000 or value <= -1000000 %}&#36;{{ value | divided_by: 1000000.0 | round: 1 }}M{% elsif value >= 1000 or value <= -1000 %}&#36;{{ value | divided_by: 1000.0 | round: 0 }}K{% else %}&#36;{{ value | round: 0 }}{% endif %}
      {% elsif flex_metric_selector._parameter_value == "'cpc'" or flex_metric_selector._parameter_value == "'cpm'"
         or flex_metric_selector._parameter_value == "'cpa'"
         or flex_metric_selector._parameter_value == "'aov'" %}
        &#36;{{ value | round: 2 }}
      {% elsif flex_metric_selector._parameter_value == "'impressions'"
         or flex_metric_selector._parameter_value == "'clicks'"
         or flex_metric_selector._parameter_value == "'conversions'" or flex_metric_selector._parameter_value == "'vtc'" %}
        {% if value >= 1000000000 or value <= -1000000000 %}{{ value | divided_by: 1000000000.0 | round: 2 }}B{% elsif value >= 1000000 or value <= -1000000 %}{{ value | divided_by: 1000000.0 | round: 2 }}M{% elsif value >= 10000 or value <= -10000 %}{{ value | divided_by: 1000.0 | round: 0 }}K{% elsif value >= 1000 or value <= -1000 %}{{ value | divided_by: 1000.0 | round: 1 }}K{% else %}{{ value | round: 0 }}{% endif %}
      {% elsif flex_metric_selector._parameter_value == "'impressionshare'"
         or flex_metric_selector._parameter_value == "'lostisrank'"
         or flex_metric_selector._parameter_value == "'lostisbudget'"
         or flex_metric_selector._parameter_value == "'clickshare'" %}
        {{ value | times: 100 | round: 1 }}%
      {% elsif flex_metric_selector._parameter_value == "'ctr'"
         or flex_metric_selector._parameter_value == "'convrate'" %}
        {{ value | times: 100 | round: 2 }}%
      {% elsif flex_metric_selector._parameter_value == "'roas'" %}
        &#36;{{ value | round: 2 }}
      {% else %}
        {{ rendered_value }}
      {% endif %} ;;
  }

  # --------------------------------------------------------------------------
  # The same selector without the coverage metrics. Impression share, click
  # share and lost impression share need Available_Impressions, which only the
  # AdGroup rows carry — offering them on a Keyword or Search Term tile
  # would hand back a column of zeroes.
  # --------------------------------------------------------------------------

  parameter: flex_basic_metric_selector {
    group_label: "Dashboard Controls"
    label: "Measure"
    description: "Measure for the Keyword and Search Term tiles, which have no impression share columns."
    type: string
    default_value: "spend"
    allowed_value: { label: "Impressions"   value: "impressions" }
    allowed_value: { label: "Clicks"        value: "clicks" }
    allowed_value: { label: "Spend"         value: "spend" }
    allowed_value: { label: "CTR"           value: "ctr" }
    allowed_value: { label: "CPC"           value: "cpc" }
    allowed_value: { label: "Conversions"   value: "conversions" }
    allowed_value: { label: "Conv. Rate"    value: "convrate" }
    allowed_value: { label: "CPA"           value: "cpa" }
    allowed_value: { label: "Revenue"       value: "revenue" }
    allowed_value: { label: "ROAS"          value: "roas" }
    allowed_value: { label: "Value / Conv." value: "aov" }
  }

  measure: flex_basic_metric {
    group_label: "Search V2"
    label_from_parameter: flex_basic_metric_selector
    description: "Selected measure over the current comparison window."
    type: number
    sql:
      {% if flex_basic_metric_selector._parameter_value == "'spend'" %} ${cmp_cost_current}
      {% elsif flex_basic_metric_selector._parameter_value == "'impressions'" %} ${cmp_impressions_current}
      {% elsif flex_basic_metric_selector._parameter_value == "'clicks'" %} ${cmp_clicks_current}
      {% elsif flex_basic_metric_selector._parameter_value == "'conversions'" %} ${cmp_conversions_sel_current}
      {% elsif flex_basic_metric_selector._parameter_value == "'revenue'" %} ${cmp_revenue_sel_current}
      {% elsif flex_basic_metric_selector._parameter_value == "'ctr'" %} ${cmp_ctr_current}
      {% elsif flex_basic_metric_selector._parameter_value == "'cpc'" %} ${cmp_cpc_current}
      {% elsif flex_basic_metric_selector._parameter_value == "'convrate'" %} ${cmp_convrate_sel_current}
      {% elsif flex_basic_metric_selector._parameter_value == "'cpa'" %} ${cmp_cpa_sel_current}
      {% elsif flex_basic_metric_selector._parameter_value == "'roas'" %} ${cmp_roas_sel_current}
      {% else %} ${cmp_aov_sel_current}
      {% endif %} ;;
    html:
      {% if value == null %}&#8709;
      {% elsif flex_basic_metric_selector._parameter_value == "'spend'"
         or flex_basic_metric_selector._parameter_value == "'revenue'" %}
        {% if value >= 1000000000 or value <= -1000000000 %}&#36;{{ value | divided_by: 1000000000.0 | round: 2 }}B{% elsif value >= 1000000 or value <= -1000000 %}&#36;{{ value | divided_by: 1000000.0 | round: 1 }}M{% elsif value >= 1000 or value <= -1000 %}&#36;{{ value | divided_by: 1000.0 | round: 0 }}K{% else %}&#36;{{ value | round: 0 }}{% endif %}
      {% elsif flex_basic_metric_selector._parameter_value == "'cpc'"
         or flex_basic_metric_selector._parameter_value == "'cpa'"
         or flex_basic_metric_selector._parameter_value == "'aov'" %}
        &#36;{{ value | round: 2 }}
      {% elsif flex_basic_metric_selector._parameter_value == "'impressions'"
         or flex_basic_metric_selector._parameter_value == "'clicks'"
         or flex_basic_metric_selector._parameter_value == "'conversions'" %}
        {% if value >= 1000000000 or value <= -1000000000 %}{{ value | divided_by: 1000000000.0 | round: 2 }}B{% elsif value >= 1000000 or value <= -1000000 %}{{ value | divided_by: 1000000.0 | round: 2 }}M{% elsif value >= 10000 or value <= -10000 %}{{ value | divided_by: 1000.0 | round: 0 }}K{% elsif value >= 1000 or value <= -1000 %}{{ value | divided_by: 1000.0 | round: 1 }}K{% else %}{{ value | round: 0 }}{% endif %}
      {% elsif flex_basic_metric_selector._parameter_value == "'ctr'"
         or flex_basic_metric_selector._parameter_value == "'convrate'" %}
        {{ value | times: 100 | round: 2 }}%
      {% elsif flex_basic_metric_selector._parameter_value == "'roas'" %}
        &#36;{{ value | round: 2 }}
      {% else %}
        {{ rendered_value }}
      {% endif %} ;;
  }

  measure: flex_basic_metric_prior {
    group_label: "Search V2"
    label: "Comparison"
    description: "Selected measure over the comparison window."
    type: number
    sql:
      {% if flex_basic_metric_selector._parameter_value == "'spend'" %} ${cmp_cost_prior}
      {% elsif flex_basic_metric_selector._parameter_value == "'impressions'" %} ${cmp_impressions_prior}
      {% elsif flex_basic_metric_selector._parameter_value == "'clicks'" %} ${cmp_clicks_prior}
      {% elsif flex_basic_metric_selector._parameter_value == "'conversions'" %} ${cmp_conversions_sel_prior}
      {% elsif flex_basic_metric_selector._parameter_value == "'revenue'" %} ${cmp_revenue_sel_prior}
      {% elsif flex_basic_metric_selector._parameter_value == "'ctr'" %} ${cmp_ctr_prior}
      {% elsif flex_basic_metric_selector._parameter_value == "'cpc'" %} ${cmp_cpc_prior}
      {% elsif flex_basic_metric_selector._parameter_value == "'convrate'" %} ${cmp_convrate_sel_prior}
      {% elsif flex_basic_metric_selector._parameter_value == "'cpa'" %} ${cmp_cpa_sel_prior}
      {% elsif flex_basic_metric_selector._parameter_value == "'roas'" %} ${cmp_roas_sel_prior}
      {% else %} ${cmp_aov_sel_prior}
      {% endif %} ;;
    html:
      {% if value == null %}&#8709;
      {% elsif flex_basic_metric_selector._parameter_value == "'spend'"
         or flex_basic_metric_selector._parameter_value == "'revenue'" %}
        {% if value >= 1000000000 or value <= -1000000000 %}&#36;{{ value | divided_by: 1000000000.0 | round: 2 }}B{% elsif value >= 1000000 or value <= -1000000 %}&#36;{{ value | divided_by: 1000000.0 | round: 1 }}M{% elsif value >= 1000 or value <= -1000 %}&#36;{{ value | divided_by: 1000.0 | round: 0 }}K{% else %}&#36;{{ value | round: 0 }}{% endif %}
      {% elsif flex_basic_metric_selector._parameter_value == "'cpc'"
         or flex_basic_metric_selector._parameter_value == "'cpa'"
         or flex_basic_metric_selector._parameter_value == "'aov'" %}
        &#36;{{ value | round: 2 }}
      {% elsif flex_basic_metric_selector._parameter_value == "'impressions'"
         or flex_basic_metric_selector._parameter_value == "'clicks'"
         or flex_basic_metric_selector._parameter_value == "'conversions'" %}
        {% if value >= 1000000000 or value <= -1000000000 %}{{ value | divided_by: 1000000000.0 | round: 2 }}B{% elsif value >= 1000000 or value <= -1000000 %}{{ value | divided_by: 1000000.0 | round: 2 }}M{% elsif value >= 10000 or value <= -10000 %}{{ value | divided_by: 1000.0 | round: 0 }}K{% elsif value >= 1000 or value <= -1000 %}{{ value | divided_by: 1000.0 | round: 1 }}K{% else %}{{ value | round: 0 }}{% endif %}
      {% elsif flex_basic_metric_selector._parameter_value == "'ctr'"
         or flex_basic_metric_selector._parameter_value == "'convrate'" %}
        {{ value | times: 100 | round: 2 }}%
      {% elsif flex_basic_metric_selector._parameter_value == "'roas'" %}
        &#36;{{ value | round: 2 }}
      {% else %}
        {{ rendered_value }}
      {% endif %} ;;
  }

  measure: flex_basic_metric_delta_pct {
    group_label: "Search V2"
    label: "Vs Comparison"
    description: "Percent change of the selected measure against the comparison window."
    type: number
    sql:
      {% if flex_basic_metric_selector._parameter_value == "'spend'" %} (${cmp_cost_current} - ${cmp_cost_prior}) / NULLIF(${cmp_cost_prior}, 0)
      {% elsif flex_basic_metric_selector._parameter_value == "'impressions'" %} (${cmp_impressions_current} - ${cmp_impressions_prior}) / NULLIF(${cmp_impressions_prior}, 0)
      {% elsif flex_basic_metric_selector._parameter_value == "'clicks'" %} (${cmp_clicks_current} - ${cmp_clicks_prior}) / NULLIF(${cmp_clicks_prior}, 0)
      {% elsif flex_basic_metric_selector._parameter_value == "'conversions'" %} (${cmp_conversions_sel_current} - ${cmp_conversions_sel_prior}) / NULLIF(${cmp_conversions_sel_prior}, 0)
      {% elsif flex_basic_metric_selector._parameter_value == "'revenue'" %} (${cmp_revenue_sel_current} - ${cmp_revenue_sel_prior}) / NULLIF(${cmp_revenue_sel_prior}, 0)
      {% elsif flex_basic_metric_selector._parameter_value == "'ctr'" %} (${cmp_ctr_current} - ${cmp_ctr_prior}) / NULLIF(${cmp_ctr_prior}, 0)
      {% elsif flex_basic_metric_selector._parameter_value == "'cpc'" %} (${cmp_cpc_current} - ${cmp_cpc_prior}) / NULLIF(${cmp_cpc_prior}, 0)
      {% elsif flex_basic_metric_selector._parameter_value == "'convrate'" %} (${cmp_convrate_sel_current} - ${cmp_convrate_sel_prior}) / NULLIF(${cmp_convrate_sel_prior}, 0)
      {% elsif flex_basic_metric_selector._parameter_value == "'cpa'" %} (${cmp_cpa_sel_current} - ${cmp_cpa_sel_prior}) / NULLIF(${cmp_cpa_sel_prior}, 0)
      {% elsif flex_basic_metric_selector._parameter_value == "'roas'" %} (${cmp_roas_sel_current} - ${cmp_roas_sel_prior}) / NULLIF(${cmp_roas_sel_prior}, 0)
      {% else %} (${cmp_aov_sel_current} - ${cmp_aov_sel_prior}) / NULLIF(${cmp_aov_sel_prior}, 0)
      {% endif %} ;;
    html:
      {% if value == null %}
        &nbsp;
      {% else %}
        {% if value > 0 %}&#9650;{% elsif value < 0 %}&#9660;{% else %}&#9644;{% endif %} {{ value | times: 100 | round: 1 }}%
      {% endif %} ;;
  }

  measure: flex_basic_metric_delta_abs {
    group_label: "Search V2"
    label: "Absolute Change"
    description: "Absolute change of the selected measure against the comparison window."
    type: number
    sql:
      {% if flex_basic_metric_selector._parameter_value == "'spend'" %} ${cmp_cost_current} - ${cmp_cost_prior}
      {% elsif flex_basic_metric_selector._parameter_value == "'impressions'" %} ${cmp_impressions_current} - ${cmp_impressions_prior}
      {% elsif flex_basic_metric_selector._parameter_value == "'clicks'" %} ${cmp_clicks_current} - ${cmp_clicks_prior}
      {% elsif flex_basic_metric_selector._parameter_value == "'conversions'" %} ${cmp_conversions_sel_current} - ${cmp_conversions_sel_prior}
      {% elsif flex_basic_metric_selector._parameter_value == "'revenue'" %} ${cmp_revenue_sel_current} - ${cmp_revenue_sel_prior}
      {% elsif flex_basic_metric_selector._parameter_value == "'ctr'" %} ${cmp_ctr_current} - ${cmp_ctr_prior}
      {% elsif flex_basic_metric_selector._parameter_value == "'cpc'" %} ${cmp_cpc_current} - ${cmp_cpc_prior}
      {% elsif flex_basic_metric_selector._parameter_value == "'convrate'" %} ${cmp_convrate_sel_current} - ${cmp_convrate_sel_prior}
      {% elsif flex_basic_metric_selector._parameter_value == "'cpa'" %} ${cmp_cpa_sel_current} - ${cmp_cpa_sel_prior}
      {% elsif flex_basic_metric_selector._parameter_value == "'roas'" %} ${cmp_roas_sel_current} - ${cmp_roas_sel_prior}
      {% else %} ${cmp_aov_sel_current} - ${cmp_aov_sel_prior}
      {% endif %} ;;
    html:
      {% if value == null %}&#8709;
      {% elsif flex_basic_metric_selector._parameter_value == "'spend'"
         or flex_basic_metric_selector._parameter_value == "'revenue'" %}
        {% if value >= 1000000000 or value <= -1000000000 %}&#36;{{ value | divided_by: 1000000000.0 | round: 2 }}B{% elsif value >= 1000000 or value <= -1000000 %}&#36;{{ value | divided_by: 1000000.0 | round: 1 }}M{% elsif value >= 1000 or value <= -1000 %}&#36;{{ value | divided_by: 1000.0 | round: 0 }}K{% else %}&#36;{{ value | round: 0 }}{% endif %}
      {% elsif flex_basic_metric_selector._parameter_value == "'cpc'"
         or flex_basic_metric_selector._parameter_value == "'cpa'"
         or flex_basic_metric_selector._parameter_value == "'aov'" %}
        &#36;{{ value | round: 2 }}
      {% elsif flex_basic_metric_selector._parameter_value == "'impressions'"
         or flex_basic_metric_selector._parameter_value == "'clicks'"
         or flex_basic_metric_selector._parameter_value == "'conversions'" %}
        {% if value >= 1000000000 or value <= -1000000000 %}{{ value | divided_by: 1000000000.0 | round: 2 }}B{% elsif value >= 1000000 or value <= -1000000 %}{{ value | divided_by: 1000000.0 | round: 2 }}M{% elsif value >= 10000 or value <= -10000 %}{{ value | divided_by: 1000.0 | round: 0 }}K{% elsif value >= 1000 or value <= -1000 %}{{ value | divided_by: 1000.0 | round: 1 }}K{% else %}{{ value | round: 0 }}{% endif %}
      {% elsif flex_basic_metric_selector._parameter_value == "'ctr'"
         or flex_basic_metric_selector._parameter_value == "'convrate'" %}
        {{ value | times: 100 | round: 2 }}%
      {% elsif flex_basic_metric_selector._parameter_value == "'roas'" %}
        &#36;{{ value | round: 2 }}
      {% else %}
        {{ rendered_value }}
      {% endif %} ;;
  }

  # --------------------------------------------------------------------------
  # Dimension pickers, one per grain.
  #
  # The prototype has a single "View by" control per tile. Here it has to be one
  # control per grain instead: offering "Keyword" on a tile pinned to AdGroup
  # rows would return a single null row, so each picker only lists the
  # dimensions that are populated at the grain its tile pins.
  # --------------------------------------------------------------------------

  parameter: dim_adgroup_selector {
    group_label: "Dashboard Controls"
    label: "Compare By"
    description: "Breakdown for the tiles that sit on AdGroup rows."
    type: string
    default_value: "campaign"
    allowed_value: { label: "Account"           value: "account" }
    allowed_value: { label: "Campaign Type"     value: "channel" }
    allowed_value: { label: "Brand / Non-Brand" value: "brand" }
    allowed_value: { label: "Campaign"          value: "campaign" }
    allowed_value: { label: "Ad Group"          value: "adgroup" }
    allowed_value: { label: "Device"            value: "device" }
  }

  dimension: dim_adgroup {
    group_label: "Search V2"
    label_from_parameter: dim_adgroup_selector
    description: "Breakdown for the tiles pinned to AdGroup rows."
    type: string
    sql:
      {% if dim_adgroup_selector._parameter_value == "'account'" %} ${account}
      {% elsif dim_adgroup_selector._parameter_value == "'channel'" %} ${channel}
      {% elsif dim_adgroup_selector._parameter_value == "'brand'" %} ${brand_non_brand}
      {% elsif dim_adgroup_selector._parameter_value == "'campaign'" %} ${campaign}
      {% elsif dim_adgroup_selector._parameter_value == "'adgroup'" %} ${ad_group}
      {% else %} ${device_label}
      {% endif %} ;;
  }

  parameter: dim_coverage_selector {
    group_label: "Dashboard Controls"
    label: "Compare By"
    description: "Breakdown for the coverage table."
    type: string
    default_value: "campaign"
    allowed_value: { label: "Account"           value: "account" }
    allowed_value: { label: "Campaign Type"     value: "channel" }
    allowed_value: { label: "Brand / Non-Brand" value: "brand" }
    allowed_value: { label: "Campaign"          value: "campaign" }
  }

  dimension: dim_coverage {
    group_label: "Search V2"
    label_from_parameter: dim_coverage_selector
    description: "Breakdown for the coverage table."
    type: string
    sql:
      {% if dim_coverage_selector._parameter_value == "'account'" %} ${account}
      {% elsif dim_coverage_selector._parameter_value == "'channel'" %} ${channel}
      {% elsif dim_coverage_selector._parameter_value == "'brand'" %} ${brand_non_brand}
      {% else %} ${campaign}
      {% endif %} ;;
  }

  parameter: dim_keyword_selector {
    group_label: "Dashboard Controls"
    label: "View By"
    description: "Row grain for the keyword table."
    type: string
    default_value: "keyword"
    allowed_value: { label: "Keyword"              value: "keyword" }
    allowed_value: { label: "Keyword + Match Type" value: "keywordmatchtype" }
    allowed_value: { label: "Ad Group + Keyword"   value: "adgroupkeyword" }
  }

  dimension: dim_keyword {
    group_label: "Search V2"
    label_from_parameter: dim_keyword_selector
    description: "Breakdown for the tiles pinned to Keyword rows."
    type: string
    sql:
      {% if dim_keyword_selector._parameter_value == "'keywordmatchtype'" %}
        ${keyword} || ' · ' || ${match_type_label}
      {% elsif dim_keyword_selector._parameter_value == "'adgroupkeyword'" %}
        ${ad_group} || ' · ' || ${keyword}
      {% else %} ${keyword}
      {% endif %} ;;
  }

  parameter: dim_term_selector {
    group_label: "Dashboard Controls"
    label: "View By"
    description: "Row grain for the search term table."
    type: string
    default_value: "searchterm"
    allowed_value: { label: "Search Term"             value: "searchterm" }
    allowed_value: { label: "Search Term + Keyword"   value: "searchtermkeyword" }
    allowed_value: { label: "Search Term + Ad Group"  value: "searchtermadgroup" }
  }

  dimension: dim_term {
    group_label: "Search V2"
    label_from_parameter: dim_term_selector
    description: "Breakdown for the tiles pinned to Search Term rows."
    type: string
    sql:
      {% if dim_term_selector._parameter_value == "'searchtermkeyword'" %}
        ${search_term} || ' · ' || ${keyword}
      {% elsif dim_term_selector._parameter_value == "'searchtermadgroup'" %}
        ${search_term} || ' · ' || ${ad_group}
      {% else %} ${search_term}
      {% endif %} ;;
  }

  # --------------------------------------------------------------------------
  # Dimensions the prototype shows that the raw table does not carry ready-made
  # --------------------------------------------------------------------------

  dimension: device_label {
    group_label: "Search V2"
    label: "Device"
    description: "Platform device value in title case (MOBILE -> Mobile)."
    type: string
    sql: CASE
           WHEN ${device} IS NULL THEN 'Unknown'
           WHEN ${device} = 'CONNECTED_TV' THEN 'Connected TV'
           ELSE INITCAP(${device})
         END ;;
  }

  dimension: match_type_label {
    group_label: "Search V2"
    label: "Match Type"
    description: "Keyword match type in title case. Null for Shopping and Performance Max, which have no match types."
    type: string
    sql: CASE
           WHEN ${keyword_match_type} IS NULL THEN 'Not applicable'
           ELSE INITCAP(${keyword_match_type})
         END ;;
  }

  dimension: query_intent {
    group_label: "Search V2"
    label: "Query Intent"
    description: "Centrally maintained query classification: Brand from the account's brand mapping, then a shared query-pattern dictionary for Local, Informational and Transactional. Anything unmatched is Other."
    type: string
    sql: CASE
           WHEN ${brand_non_brand} = 'Brand' THEN 'Brand'
           WHEN LOWER(${search_term}) REGEXP '.*(near me|open now|hours|today|nearby|directions).*' THEN 'Local'
           WHEN LOWER(${search_term}) REGEXP '.*(how |best |ideas| vs |review|cost|calculator|what |why |free |compare|guide).*' THEN 'Informational'
           WHEN LOWER(${search_term}) REGEXP '.*(sale|deal|deals|coupon|buy|price|pricing|quote|demo|install|order|book|hire|cheap|discount).*' THEN 'Transactional'
           WHEN ${search_term} IS NULL THEN 'Other'
           ELSE 'Other'
         END ;;
  }

  # --------------------------------------------------------------------------
  # Coverage shares
  #
  # Impression share, lost IS (rank) and lost IS (budget) are defined here
  # against ELIGIBLE IMPRESSIONS — impressions + lost to rank + lost to budget —
  # rather than against the Available_Impressions column. Two reasons:
  #
  #   * The three shares then satisfy the platform identity, summing to 1. A
  #     reader can take them at face value.
  #   * Available_Impressions does not cohere with the lost-impression columns
  #     in this source. Over a recent week it reports 2.07M available against
  #     3.62M impressions lost to rank, and 546 rows carry lost-to-rank numbers
  #     with Available_Impressions at 0. Dividing by it returns shares over
  #     100% — Performance Max reads 235% impression share.
  #
  # The existing `impression_share` and `search_lost_is_rank_pct_static_metrics`
  # are left alone: the v1 dashboards are built on them, and the second one
  # divides an AVERAGE by a SUM, which is what was hiding the problem.
  #
  # `click_share` still divides by Available_Clicks; that column has no
  # equivalent identity to fall back on. Read it as indicative.
  # --------------------------------------------------------------------------

  measure: coverage_eligible_impressions {
    group_label: "Search V2"
    label: "Eligible Impressions"
    description: "Impressions plus impressions lost to rank plus impressions lost to budget. The denominator of the three coverage shares. Search publishers only (Google Ads, Microsoft Ads)."
    type: number
    sql: ${search_impressions} + ${total_search_lost_is_rank} + ${total_search_lost_is_budget} ;;
    value_format_name: decimal_0
  }

  measure: coverage_impression_share {
    group_label: "Search V2"
    label: "Search Impr. Share"
    description: "Impressions over eligible impressions. Search publishers only (Google Ads, Microsoft Ads)."
    type: number
    sql: ${search_impressions} / NULLIF(${coverage_eligible_impressions}, 0) ;;
    value_format_name: percent_1
  }

  measure: coverage_lost_is_rank {
    group_label: "Search V2"
    label: "Lost IS (Rank)"
    description: "Impressions lost to Ad Rank over eligible impressions. Search publishers only (Google Ads, Microsoft Ads)."
    type: number
    sql: ${total_search_lost_is_rank} / NULLIF(${coverage_eligible_impressions}, 0) ;;
    value_format_name: percent_1
  }

  measure: coverage_lost_is_budget {
    group_label: "Search V2"
    label: "Lost IS (Budget)"
    description: "Impressions lost to budget over eligible impressions. Search publishers only (Google Ads, Microsoft Ads)."
    type: number
    sql: ${total_search_lost_is_budget} / NULLIF(${coverage_eligible_impressions}, 0) ;;
    value_format_name: percent_1
  }


  # --------------------------------------------------------------------------
  # Coverage trend window (the prototype's fixed "last 16 weeks" line chart)
  # --------------------------------------------------------------------------

  dimension: in_last_16_weeks {
    group_label: "Search V2"
    label: "In Last 16 Weeks"
    description: "Rows inside the 16 complete weeks ending at the latest date in the data."
    type: yesno
    sql: ${date_raw}::DATE >= DATEADD('week', -16, DATE_TRUNC('week', ${cmp_anchor_date}))
         AND ${date_raw}::DATE <= ${cmp_anchor_date} ;;
  }

  # --------------------------------------------------------------------------
  # Longer-run trend (26 weeks or 20 months, independent of the date filter)
  # --------------------------------------------------------------------------

  parameter: longrun_grain {
    group_label: "Dashboard Controls"
    label: "Grain"
    description: "Weekly (26 complete weeks) or monthly (20 months) for the longer-run trend."
    type: string
    default_value: "week"
    allowed_value: { label: "Weekly, 26 Weeks"   value: "week" }
    allowed_value: { label: "Monthly, 20 Months" value: "month" }
  }

  dimension: longrun_bucket {
    group_label: "Search V2"
    label: "Period"
    label_from_parameter: longrun_grain
    description: "Week start or month of the longer-run trend."
    type: date
    convert_tz: no
    datatype: date
    sql:
      {% if longrun_grain._parameter_value == "'month'" %}
        DATE_TRUNC('month', ${date_raw}::DATE)
      {% else %}
        DATE_TRUNC('week', ${date_raw}::DATE)
      {% endif %} ;;
  }

  dimension: in_longrun_window {
    group_label: "Search V2"
    label: "In Longer-Run Window"
    description: "The last 26 complete weeks, or the last 20 months, depending on the longer-run grain."
    type: yesno
    sql:
      {% if longrun_grain._parameter_value == "'month'" %}
        ${date_raw}::DATE >= DATEADD('month', -19, DATE_TRUNC('month', ${cmp_anchor_date}))
      {% else %}
        ${date_raw}::DATE >= DATEADD('week', -26, DATE_TRUNC('week', ${cmp_anchor_date}))
        AND ${date_raw}::DATE < DATE_TRUNC('week', ${cmp_anchor_date})
      {% endif %} ;;
  }

  # v3 copies of the three fields above. The spec replaces the single
  # "Monthly, 20 Months" option with 13 and 24 months, and a 20-month value
  # that no longer exists would break any saved v2 link that carries it, so
  # search_dashboard_v2 keeps longrun_grain / longrun_bucket /
  # in_longrun_window untouched and v3 reads these instead.
  parameter: longrun_grain_v3 {
    group_label: "Dashboard Controls"
    label: "Grain"
    description: "Weekly (26 complete weeks), or monthly over 13 or 24 months, for the longer-run trend."
    type: string
    default_value: "week"
    allowed_value: { label: "Weekly, 26 Weeks"   value: "week" }
    allowed_value: { label: "Monthly, 13 Months" value: "month13" }
    allowed_value: { label: "Monthly, 24 Months" value: "month24" }
  }

  dimension: longrun_bucket_v3 {
    group_label: "Search V2"
    label: "Period"
    label_from_parameter: longrun_grain_v3
    description: "Week start or month of the longer-run trend."
    type: date
    convert_tz: no
    datatype: date
    sql:
      {% if longrun_grain_v3._parameter_value == "'month13'"
         or longrun_grain_v3._parameter_value == "'month24'" %}
        DATE_TRUNC('month', ${date_raw}::DATE)
      {% else %}
        DATE_TRUNC('week', ${date_raw}::DATE)
      {% endif %} ;;
  }

  dimension: in_longrun_window_v3 {
    group_label: "Search V2"
    label: "In Longer-Run Window"
    description: "The last 26 complete weeks, or the last 13 or 24 months, depending on the longer-run grain."
    type: yesno
    sql:
      {% if longrun_grain_v3._parameter_value == "'month13'" %}
        ${date_raw}::DATE >= DATEADD('month', -12, DATE_TRUNC('month', ${cmp_anchor_date}))
      {% elsif longrun_grain_v3._parameter_value == "'month24'" %}
        ${date_raw}::DATE >= DATEADD('month', -23, DATE_TRUNC('month', ${cmp_anchor_date}))
      {% else %}
        ${date_raw}::DATE >= DATEADD('week', -26, DATE_TRUNC('week', ${cmp_anchor_date}))
        AND ${date_raw}::DATE < DATE_TRUNC('week', ${cmp_anchor_date})
      {% endif %} ;;
  }

  # --------------------------------------------------------------------------
  # Plain selectable measures. These honour the dashboard Date Range as an
  # ordinary WHERE clause, for the tiles that trend a single period.
  # --------------------------------------------------------------------------

  # The Cumulative chart gets its own selector and measure. A running total
  # only reads as a running total on a metric you can add up, so the spec gives
  # it five volume metrics while Longer Run Metric keeps the full list. The two
  # used to share plain_metric_selector, which meant one list had to serve both.
  # plain_metric stays as it is: search_dashboard_v2 still points its own
  # Cumulative Metric filter at plain_metric_selector and reads plain_metric.
  parameter: cumulative_metric_selector {
    group_label: "Dashboard Controls"
    label: "Cumulative Measure"
    description: "Measure behind the Pacing page's cumulative chart. Volume metrics only — a running total of a rate is meaningless."
    type: string
    default_value: "conversions"
    allowed_value: { label: "Impressions"  value: "impressions" }
    allowed_value: { label: "Clicks"       value: "clicks" }
    allowed_value: { label: "Spend"        value: "spend" }
    allowed_value: { label: "Conversions"  value: "conversions" }
    allowed_value: { label: "Revenue"      value: "revenue" }
  }

  measure: cumulative_metric {
    group_label: "Search V2"
    label_from_parameter: cumulative_metric_selector
    description: "Volume measure behind the Pacing page's cumulative chart."
    type: number
    sql:
      {% if cumulative_metric_selector._parameter_value == "'impressions'" %} ${total_impressions}
      {% elsif cumulative_metric_selector._parameter_value == "'clicks'" %} ${total_clicks}
      {% elsif cumulative_metric_selector._parameter_value == "'spend'" %} ${total_cost}
      {% elsif cumulative_metric_selector._parameter_value == "'revenue'" %} ${total_revenue_sel}
      {% else %} ${total_conversions_sel}
      {% endif %} ;;
    html:
      {% if value == null %}&#8709;
      {% elsif cumulative_metric_selector._parameter_value == "'spend'"
         or cumulative_metric_selector._parameter_value == "'revenue'" %}
        {% if value >= 1000000000 or value <= -1000000000 %}&#36;{{ value | divided_by: 1000000000.0 | round: 2 }}B{% elsif value >= 1000000 or value <= -1000000 %}&#36;{{ value | divided_by: 1000000.0 | round: 1 }}M{% elsif value >= 1000 or value <= -1000 %}&#36;{{ value | divided_by: 1000.0 | round: 0 }}K{% else %}&#36;{{ value | round: 0 }}{% endif %}
      {% else %}
        {% if value >= 1000000000 or value <= -1000000000 %}{{ value | divided_by: 1000000000.0 | round: 2 }}B{% elsif value >= 1000000 or value <= -1000000 %}{{ value | divided_by: 1000000.0 | round: 2 }}M{% elsif value >= 10000 or value <= -10000 %}{{ value | divided_by: 1000.0 | round: 0 }}K{% elsif value >= 1000 or value <= -1000 %}{{ value | divided_by: 1000.0 | round: 1 }}K{% else %}{{ value | round: 0 }}{% endif %}
      {% endif %} ;;
  }

  parameter: plain_metric_selector {
    group_label: "Dashboard Controls"
    label: "Measure"
    description: "Measure for the tiles that show a single period (no comparison window)."
    type: string
    default_value: "spend"
    allowed_value: { label: "Impressions"        value: "impressions" }
    allowed_value: { label: "Clicks"             value: "clicks" }
    allowed_value: { label: "Spend"              value: "spend" }
    allowed_value: { label: "CTR"                value: "ctr" }
    allowed_value: { label: "CPC"                value: "cpc" }
    allowed_value: { label: "CPM"                value: "cpm" }
    allowed_value: { label: "Conversions"        value: "conversions" }
    allowed_value: { label: "Conv. Rate"         value: "convrate" }
    allowed_value: { label: "CPA"                value: "cpa" }
    allowed_value: { label: "Revenue"            value: "revenue" }
    allowed_value: { label: "ROAS"               value: "roas" }
    allowed_value: { label: "Value / Conv."      value: "aov" }
    allowed_value: { label: "Search Impr. Share" value: "impressionshare" }
    allowed_value: { label: "Lost IS (Rank)"     value: "lostisrank" }
    allowed_value: { label: "Lost IS (Budget)"   value: "lostisbudget" }
    allowed_value: { label: "Click Share"        value: "clickshare" }
  }

  measure: plain_metric {
    group_label: "Search V2"
    label_from_parameter: plain_metric_selector
    description: "Measure for the tiles that show a single period (no comparison window)."
    type: number
    sql:
      {% if plain_metric_selector._parameter_value == "'spend'" %} ${total_cost}
      {% elsif plain_metric_selector._parameter_value == "'impressions'" %} ${total_impressions}
      {% elsif plain_metric_selector._parameter_value == "'clicks'" %} ${total_clicks}
      {% elsif plain_metric_selector._parameter_value == "'conversions'" %} ${total_conversions_sel}
      {% elsif plain_metric_selector._parameter_value == "'revenue'" %} ${total_revenue_sel}
      {% elsif plain_metric_selector._parameter_value == "'ctr'" %} ${ctr}
      {% elsif plain_metric_selector._parameter_value == "'cpc'" %} ${cpc}
      {% elsif plain_metric_selector._parameter_value == "'cpm'" %} ${cpm}
      {% elsif plain_metric_selector._parameter_value == "'convrate'" %} ${conversion_rate_sel}
      {% elsif plain_metric_selector._parameter_value == "'cpa'" %} ${cpa_sel}
      {% elsif plain_metric_selector._parameter_value == "'roas'" %} ${roas_sel}
      {% elsif plain_metric_selector._parameter_value == "'aov'" %} ${value_per_conversion_sel}
      {% elsif plain_metric_selector._parameter_value == "'impressionshare'" %} ${coverage_impression_share}
      {% elsif plain_metric_selector._parameter_value == "'lostisrank'" %} ${coverage_lost_is_rank}
      {% elsif plain_metric_selector._parameter_value == "'lostisbudget'" %} ${coverage_lost_is_budget}
      {% else %} ${click_share}
      {% endif %} ;;
    html:
      {% if value == null %}&#8709;
      {% elsif plain_metric_selector._parameter_value == "'spend'"
         or plain_metric_selector._parameter_value == "'revenue'" %}
        {% if value >= 1000000000 or value <= -1000000000 %}&#36;{{ value | divided_by: 1000000000.0 | round: 2 }}B{% elsif value >= 1000000 or value <= -1000000 %}&#36;{{ value | divided_by: 1000000.0 | round: 1 }}M{% elsif value >= 1000 or value <= -1000 %}&#36;{{ value | divided_by: 1000.0 | round: 0 }}K{% else %}&#36;{{ value | round: 0 }}{% endif %}
      {% elsif plain_metric_selector._parameter_value == "'cpc'" or plain_metric_selector._parameter_value == "'cpm'"
         or plain_metric_selector._parameter_value == "'cpa'"
         or plain_metric_selector._parameter_value == "'aov'" %}
        &#36;{{ value | round: 2 }}
      {% elsif plain_metric_selector._parameter_value == "'impressions'"
         or plain_metric_selector._parameter_value == "'clicks'"
         or plain_metric_selector._parameter_value == "'conversions'" %}
        {% if value >= 1000000000 or value <= -1000000000 %}{{ value | divided_by: 1000000000.0 | round: 2 }}B{% elsif value >= 1000000 or value <= -1000000 %}{{ value | divided_by: 1000000.0 | round: 2 }}M{% elsif value >= 10000 or value <= -10000 %}{{ value | divided_by: 1000.0 | round: 0 }}K{% elsif value >= 1000 or value <= -1000 %}{{ value | divided_by: 1000.0 | round: 1 }}K{% else %}{{ value | round: 0 }}{% endif %}
      {% elsif plain_metric_selector._parameter_value == "'impressionshare'"
         or plain_metric_selector._parameter_value == "'lostisrank'"
         or plain_metric_selector._parameter_value == "'lostisbudget'"
         or plain_metric_selector._parameter_value == "'clickshare'" %}
        {{ value | times: 100 | round: 1 }}%
      {% elsif plain_metric_selector._parameter_value == "'ctr'"
         or plain_metric_selector._parameter_value == "'convrate'" %}
        {{ value | times: 100 | round: 2 }}%
      {% elsif plain_metric_selector._parameter_value == "'roas'" %}
        &#36;{{ value | round: 2 }}
      {% else %}
        {{ rendered_value }}
      {% endif %} ;;
  }

  parameter: plain_paired_metric_selector {
    group_label: "Dashboard Controls"
    label: "Paired With"
    description: "Second metric, drawn as a line on the right axis of the combo charts."
    type: string
    default_value: "cpa"
    allowed_value: { label: "CTR"                value: "ctr" }
    allowed_value: { label: "CPC"                value: "cpc" }
    allowed_value: { label: "CPM"                value: "cpm" }
    allowed_value: { label: "Conv. Rate"         value: "convrate" }
    allowed_value: { label: "CPA"                value: "cpa" }
    allowed_value: { label: "ROAS"               value: "roas" }
    allowed_value: { label: "Value / Conv."      value: "aov" }
    allowed_value: { label: "Search Impr. Share" value: "impressionshare" }
  }

  measure: plain_paired_metric {
    group_label: "Search V2"
    label_from_parameter: plain_paired_metric_selector
    description: "Second metric, drawn as a line on the right axis of the combo charts."
    type: number
    sql:
      {% if plain_paired_metric_selector._parameter_value == "'ctr'" %} ${ctr}
      {% elsif plain_paired_metric_selector._parameter_value == "'cpc'" %} ${cpc}
      {% elsif plain_paired_metric_selector._parameter_value == "'cpm'" %} ${cpm}
      {% elsif plain_paired_metric_selector._parameter_value == "'aov'" %} ${value_per_conversion_sel}
      {% elsif plain_paired_metric_selector._parameter_value == "'convrate'" %} ${conversion_rate_sel}
      {% elsif plain_paired_metric_selector._parameter_value == "'cpa'" %} ${cpa_sel}
      {% elsif plain_paired_metric_selector._parameter_value == "'roas'" %} ${roas_sel}
      {% else %} ${coverage_impression_share}
      {% endif %} ;;
    html:
      {% if value == null %}&#8709;
      {% elsif plain_paired_metric_selector._parameter_value == "'cpc'"
         or plain_paired_metric_selector._parameter_value == "'cpa'" %}
        &#36;{{ value | round: 2 }}
      {% elsif plain_paired_metric_selector._parameter_value == "'impressionshare'" %}
        {{ value | times: 100 | round: 1 }}%
      {% elsif plain_paired_metric_selector._parameter_value == "'ctr'"
         or plain_paired_metric_selector._parameter_value == "'convrate'" %}
        {{ value | times: 100 | round: 2 }}%
      {% elsif plain_paired_metric_selector._parameter_value == "'roas'" %}
        &#36;{{ value | round: 2 }}
      {% else %}
        {{ rendered_value }}
      {% endif %} ;;
  }

  # --------------------------------------------------------------------------
  # Fixed windowed KPIs. The Pacing page shows the same six every time, so
  # they get their own named measures instead of going through a selector.
  # --------------------------------------------------------------------------

  measure: win_spend {
    group_label: "Search V2"
    label: "Spend"
    description: "Spend over the current comparison window."
    type: number
    sql: ${cmp_cost_current} ;;
    html: {% if value >= 1000000000 or value <= -1000000000 %}&#36;{{ value | divided_by: 1000000000.0 | round: 2 }}B{% elsif value >= 1000000 or value <= -1000000 %}&#36;{{ value | divided_by: 1000000.0 | round: 1 }}M{% elsif value >= 1000 or value <= -1000 %}&#36;{{ value | divided_by: 1000.0 | round: 0 }}K{% else %}&#36;{{ value | round: 0 }}{% endif %} ;;
  }

  measure: win_spend_prior {
    group_label: "Search V2"
    label: "Spend, Comparison"
    description: "Spend over the comparison window."
    type: number
    sql: ${cmp_cost_prior} ;;
    html: {% if value >= 1000000000 or value <= -1000000000 %}&#36;{{ value | divided_by: 1000000000.0 | round: 2 }}B{% elsif value >= 1000000 or value <= -1000000 %}&#36;{{ value | divided_by: 1000000.0 | round: 1 }}M{% elsif value >= 1000 or value <= -1000 %}&#36;{{ value | divided_by: 1000.0 | round: 0 }}K{% else %}&#36;{{ value | round: 0 }}{% endif %} ;;
  }

  measure: win_spend_delta_pct {
    group_label: "Search V2"
    label: "Spend, Vs Comparison"
    description: "Percent change in Spend against the comparison window."
    type: number
    sql: (${cmp_cost_current} - ${cmp_cost_prior}) / NULLIF(${cmp_cost_prior}, 0) ;;
    html:
      {% if value == null %}
        &nbsp;
      {% else %}
        {% if value > 0 %}&#9650;{% elsif value < 0 %}&#9660;{% else %}&#9644;{% endif %} {{ value | times: 100 | round: 1 }}%
      {% endif %} ;;
  }

  measure: win_impressions {
    group_label: "Search V2"
    label: "Impressions"
    description: "Impressions over the current comparison window."
    type: number
    sql: ${cmp_impressions_current} ;;
    html: {% if value >= 1000000000 or value <= -1000000000 %}{{ value | divided_by: 1000000000.0 | round: 2 }}B{% elsif value >= 1000000 or value <= -1000000 %}{{ value | divided_by: 1000000.0 | round: 2 }}M{% elsif value >= 10000 or value <= -10000 %}{{ value | divided_by: 1000.0 | round: 0 }}K{% elsif value >= 1000 or value <= -1000 %}{{ value | divided_by: 1000.0 | round: 1 }}K{% else %}{{ value | round: 0 }}{% endif %} ;;
  }

  measure: win_impressions_prior {
    group_label: "Search V2"
    label: "Impressions, Comparison"
    description: "Impressions over the comparison window."
    type: number
    sql: ${cmp_impressions_prior} ;;
    html: {% if value >= 1000000000 or value <= -1000000000 %}{{ value | divided_by: 1000000000.0 | round: 2 }}B{% elsif value >= 1000000 or value <= -1000000 %}{{ value | divided_by: 1000000.0 | round: 2 }}M{% elsif value >= 10000 or value <= -10000 %}{{ value | divided_by: 1000.0 | round: 0 }}K{% elsif value >= 1000 or value <= -1000 %}{{ value | divided_by: 1000.0 | round: 1 }}K{% else %}{{ value | round: 0 }}{% endif %} ;;
  }

  measure: win_impressions_delta_pct {
    group_label: "Search V2"
    label: "Impressions, Vs Comparison"
    description: "Percent change in Impressions against the comparison window."
    type: number
    sql: (${cmp_impressions_current} - ${cmp_impressions_prior}) / NULLIF(${cmp_impressions_prior}, 0) ;;
    html:
      {% if value == null %}
        &nbsp;
      {% else %}
        {% if value > 0 %}&#9650;{% elsif value < 0 %}&#9660;{% else %}&#9644;{% endif %} {{ value | times: 100 | round: 1 }}%
      {% endif %} ;;
  }

  measure: win_clicks {
    group_label: "Search V2"
    label: "Clicks"
    description: "Clicks over the current comparison window."
    type: number
    sql: ${cmp_clicks_current} ;;
    html: {% if value >= 1000000000 or value <= -1000000000 %}{{ value | divided_by: 1000000000.0 | round: 2 }}B{% elsif value >= 1000000 or value <= -1000000 %}{{ value | divided_by: 1000000.0 | round: 2 }}M{% elsif value >= 10000 or value <= -10000 %}{{ value | divided_by: 1000.0 | round: 0 }}K{% elsif value >= 1000 or value <= -1000 %}{{ value | divided_by: 1000.0 | round: 1 }}K{% else %}{{ value | round: 0 }}{% endif %} ;;
  }

  measure: win_clicks_prior {
    group_label: "Search V2"
    label: "Clicks, Comparison"
    description: "Clicks over the comparison window."
    type: number
    sql: ${cmp_clicks_prior} ;;
    html: {% if value >= 1000000000 or value <= -1000000000 %}{{ value | divided_by: 1000000000.0 | round: 2 }}B{% elsif value >= 1000000 or value <= -1000000 %}{{ value | divided_by: 1000000.0 | round: 2 }}M{% elsif value >= 10000 or value <= -10000 %}{{ value | divided_by: 1000.0 | round: 0 }}K{% elsif value >= 1000 or value <= -1000 %}{{ value | divided_by: 1000.0 | round: 1 }}K{% else %}{{ value | round: 0 }}{% endif %} ;;
  }

  measure: win_clicks_delta_pct {
    group_label: "Search V2"
    label: "Clicks, Vs Comparison"
    description: "Percent change in Clicks against the comparison window."
    type: number
    sql: (${cmp_clicks_current} - ${cmp_clicks_prior}) / NULLIF(${cmp_clicks_prior}, 0) ;;
    html:
      {% if value == null %}
        &nbsp;
      {% else %}
        {% if value > 0 %}&#9650;{% elsif value < 0 %}&#9660;{% else %}&#9644;{% endif %} {{ value | times: 100 | round: 1 }}%
      {% endif %} ;;
  }

  measure: win_conversions {
    group_label: "Search V2"
    label: "Conversions"
    description: "Conversions over the current comparison window. Mixes conversion definitions across publishers – filter Conversion Type or Publisher for cross-channel comparisons."
    type: number
    sql: ${cmp_conversions_current} ;;
    html: {% if value >= 1000000000 or value <= -1000000000 %}{{ value | divided_by: 1000000000.0 | round: 2 }}B{% elsif value >= 1000000 or value <= -1000000 %}{{ value | divided_by: 1000000.0 | round: 2 }}M{% elsif value >= 10000 or value <= -10000 %}{{ value | divided_by: 1000.0 | round: 0 }}K{% elsif value >= 1000 or value <= -1000 %}{{ value | divided_by: 1000.0 | round: 1 }}K{% else %}{{ value | round: 0 }}{% endif %} ;;
  }

  measure: win_conversions_prior {
    group_label: "Search V2"
    label: "Conversions, Comparison"
    description: "Conversions over the comparison window. Mixes conversion definitions across publishers – filter Conversion Type or Publisher for cross-channel comparisons."
    type: number
    sql: ${cmp_conversions_prior} ;;
    html: {% if value >= 1000000000 or value <= -1000000000 %}{{ value | divided_by: 1000000000.0 | round: 2 }}B{% elsif value >= 1000000 or value <= -1000000 %}{{ value | divided_by: 1000000.0 | round: 2 }}M{% elsif value >= 10000 or value <= -10000 %}{{ value | divided_by: 1000.0 | round: 0 }}K{% elsif value >= 1000 or value <= -1000 %}{{ value | divided_by: 1000.0 | round: 1 }}K{% else %}{{ value | round: 0 }}{% endif %} ;;
  }

  measure: win_conversions_delta_pct {
    group_label: "Search V2"
    label: "Conversions, Vs Comparison"
    description: "Percent change in Conversions against the comparison window. Mixes conversion definitions across publishers – filter Conversion Type or Publisher for cross-channel comparisons."
    type: number
    sql: (${cmp_conversions_current} - ${cmp_conversions_prior}) / NULLIF(${cmp_conversions_prior}, 0) ;;
    html:
      {% if value == null %}
        &nbsp;
      {% else %}
        {% if value > 0 %}&#9650;{% elsif value < 0 %}&#9660;{% else %}&#9644;{% endif %} {{ value | times: 100 | round: 1 }}%
      {% endif %} ;;
  }

  measure: win_revenue {
    group_label: "Search V2"
    label: "Revenue"
    description: "Revenue over the current comparison window."
    type: number
    sql: ${cmp_revenue_current} ;;
    html: {% if value >= 1000000000 or value <= -1000000000 %}&#36;{{ value | divided_by: 1000000000.0 | round: 2 }}B{% elsif value >= 1000000 or value <= -1000000 %}&#36;{{ value | divided_by: 1000000.0 | round: 1 }}M{% elsif value >= 1000 or value <= -1000 %}&#36;{{ value | divided_by: 1000.0 | round: 0 }}K{% else %}&#36;{{ value | round: 0 }}{% endif %} ;;
  }

  measure: win_revenue_prior {
    group_label: "Search V2"
    label: "Revenue, Comparison"
    description: "Revenue over the comparison window."
    type: number
    sql: ${cmp_revenue_prior} ;;
    html: {% if value >= 1000000000 or value <= -1000000000 %}&#36;{{ value | divided_by: 1000000000.0 | round: 2 }}B{% elsif value >= 1000000 or value <= -1000000 %}&#36;{{ value | divided_by: 1000000.0 | round: 1 }}M{% elsif value >= 1000 or value <= -1000 %}&#36;{{ value | divided_by: 1000.0 | round: 0 }}K{% else %}&#36;{{ value | round: 0 }}{% endif %} ;;
  }

  measure: win_revenue_delta_pct {
    group_label: "Search V2"
    label: "Revenue, Vs Comparison"
    description: "Percent change in Revenue against the comparison window."
    type: number
    sql: (${cmp_revenue_current} - ${cmp_revenue_prior}) / NULLIF(${cmp_revenue_prior}, 0) ;;
    html:
      {% if value == null %}
        &nbsp;
      {% else %}
        {% if value > 0 %}&#9650;{% elsif value < 0 %}&#9660;{% else %}&#9644;{% endif %} {{ value | times: 100 | round: 1 }}%
      {% endif %} ;;
  }

  measure: win_ctr {
    group_label: "Search V2"
    label: "CTR"
    description: "CTR over the current comparison window."
    type: number
    sql: ${cmp_ctr_current} ;;
    html: {{ value | times: 100 | round: 2 }}% ;;
  }

  measure: win_ctr_prior {
    group_label: "Search V2"
    label: "CTR, Comparison"
    description: "CTR over the comparison window."
    type: number
    sql: ${cmp_ctr_prior} ;;
    html: {{ value | times: 100 | round: 2 }}% ;;
  }

  measure: win_ctr_delta_pct {
    group_label: "Search V2"
    label: "CTR, Vs Comparison"
    description: "Percent change in CTR against the comparison window."
    type: number
    sql: (${cmp_ctr_current} - ${cmp_ctr_prior}) / NULLIF(${cmp_ctr_prior}, 0) ;;
    html:
      {% if value == null %}
        &nbsp;
      {% else %}
        {% if value > 0 %}&#9650;{% elsif value < 0 %}&#9660;{% else %}&#9644;{% endif %} {{ value | times: 100 | round: 1 }}%
      {% endif %} ;;
  }

  measure: win_cpc {
    group_label: "Search V2"
    label: "CPC"
    description: "CPC over the current comparison window."
    type: number
    sql: ${cmp_cpc_current} ;;
    html: &#36;{{ value | round: 2 }} ;;
  }

  measure: win_cpc_prior {
    group_label: "Search V2"
    label: "CPC, Comparison"
    description: "CPC over the comparison window."
    type: number
    sql: ${cmp_cpc_prior} ;;
    html: &#36;{{ value | round: 2 }} ;;
  }

  measure: win_cpc_delta_pct {
    group_label: "Search V2"
    label: "CPC, Vs Comparison"
    description: "Percent change in CPC against the comparison window."
    type: number
    sql: (${cmp_cpc_current} - ${cmp_cpc_prior}) / NULLIF(${cmp_cpc_prior}, 0) ;;
    html:
      {% if value == null %}
        &nbsp;
      {% else %}
        {% if value > 0 %}&#9650;{% elsif value < 0 %}&#9660;{% else %}&#9644;{% endif %} {{ value | times: 100 | round: 1 }}%
      {% endif %} ;;
  }

  measure: win_convrate {
    group_label: "Search V2"
    label: "Conv. Rate"
    description: "Conv. rate over the current comparison window."
    type: number
    sql: ${cmp_convrate_current} ;;
    html: {{ value | times: 100 | round: 2 }}% ;;
  }

  measure: win_convrate_prior {
    group_label: "Search V2"
    label: "Conv. Rate, Comparison"
    description: "Conv. rate over the comparison window."
    type: number
    sql: ${cmp_convrate_prior} ;;
    html: {{ value | times: 100 | round: 2 }}% ;;
  }

  measure: win_convrate_delta_pct {
    group_label: "Search V2"
    label: "Conv. Rate, Vs Comparison"
    description: "Percent change in Conv. rate against the comparison window."
    type: number
    sql: (${cmp_convrate_current} - ${cmp_convrate_prior}) / NULLIF(${cmp_convrate_prior}, 0) ;;
    html:
      {% if value == null %}
        &nbsp;
      {% else %}
        {% if value > 0 %}&#9650;{% elsif value < 0 %}&#9660;{% else %}&#9644;{% endif %} {{ value | times: 100 | round: 1 }}%
      {% endif %} ;;
  }

  measure: win_cpa {
    group_label: "Search V2"
    label: "CPA"
    description: "CPA over the current comparison window."
    type: number
    sql: ${cmp_cpa_current} ;;
    html: &#36;{{ value | round: 2 }} ;;
  }

  measure: win_cpa_prior {
    group_label: "Search V2"
    label: "CPA, Comparison"
    description: "CPA over the comparison window."
    type: number
    sql: ${cmp_cpa_prior} ;;
    html: &#36;{{ value | round: 2 }} ;;
  }

  measure: win_cpa_delta_pct {
    group_label: "Search V2"
    label: "CPA, Vs Comparison"
    description: "Percent change in CPA against the comparison window."
    type: number
    sql: (${cmp_cpa_current} - ${cmp_cpa_prior}) / NULLIF(${cmp_cpa_prior}, 0) ;;
    html:
      {% if value == null %}
        &nbsp;
      {% else %}
        {% if value > 0 %}&#9650;{% elsif value < 0 %}&#9660;{% else %}&#9644;{% endif %} {{ value | times: 100 | round: 1 }}%
      {% endif %} ;;
  }

  measure: win_roas {
    group_label: "Search V2"
    label: "ROAS"
    description: "ROAS over the current comparison window."
    type: number
    sql: ${cmp_roas_current} ;;
    html: &#36;{{ value | round: 2 }} ;;
  }

  measure: win_roas_prior {
    group_label: "Search V2"
    label: "ROAS, Comparison"
    description: "ROAS over the comparison window."
    type: number
    sql: ${cmp_roas_prior} ;;
    html: &#36;{{ value | round: 2 }} ;;
  }

  measure: win_roas_delta_pct {
    group_label: "Search V2"
    label: "ROAS, Vs Comparison"
    description: "Percent change in ROAS against the comparison window."
    type: number
    sql: (${cmp_roas_current} - ${cmp_roas_prior}) / NULLIF(${cmp_roas_prior}, 0) ;;
    html:
      {% if value == null %}
        &nbsp;
      {% else %}
        {% if value > 0 %}&#9650;{% elsif value < 0 %}&#9660;{% else %}&#9644;{% endif %} {{ value | times: 100 | round: 1 }}%
      {% endif %} ;;
  }

  measure: win_aov {
    group_label: "Search V2"
    label: "Value / Conv."
    description: "Value / conv. over the current comparison window."
    type: number
    sql: ${cmp_aov_current} ;;
    html: &#36;{{ value | round: 2 }} ;;
  }

  measure: win_aov_prior {
    group_label: "Search V2"
    label: "Value / Conv., Comparison"
    description: "Value / conv. over the comparison window."
    type: number
    sql: ${cmp_aov_prior} ;;
    html: &#36;{{ value | round: 2 }} ;;
  }

  measure: win_aov_delta_pct {
    group_label: "Search V2"
    label: "Value / Conv., Vs Comparison"
    description: "Percent change in Value / conv. against the comparison window."
    type: number
    sql: (${cmp_aov_current} - ${cmp_aov_prior}) / NULLIF(${cmp_aov_prior}, 0) ;;
    html:
      {% if value == null %}
        &nbsp;
      {% else %}
        {% if value > 0 %}&#9650;{% elsif value < 0 %}&#9660;{% else %}&#9644;{% endif %} {{ value | times: 100 | round: 1 }}%
      {% endif %} ;;
  }

  measure: win_impressionshare {
    group_label: "Search V2"
    label: "Impression Share"
    description: "Search impr. share over the current comparison window. Search publishers only (Google Ads, Microsoft Ads)."
    type: number
    sql: ${cmp_coverage_is_current} ;;
    html: {{ value | times: 100 | round: 1 }}% ;;
  }

  measure: win_impressionshare_prior {
    group_label: "Search V2"
    label: "Search Impr. Share, Comparison"
    description: "Search impr. share over the comparison window. Search publishers only (Google Ads, Microsoft Ads)."
    type: number
    sql: ${cmp_coverage_is_prior} ;;
    html: {{ value | times: 100 | round: 1 }}% ;;
  }

  measure: win_impressionshare_delta_pct {
    group_label: "Search V2"
    label: "Search Impr. Share, Vs Comparison"
    description: "Percent change in Search impr. share against the comparison window. Search publishers only (Google Ads, Microsoft Ads)."
    type: number
    sql: (${cmp_coverage_is_current} - ${cmp_coverage_is_prior}) / NULLIF(${cmp_coverage_is_prior}, 0) ;;
    html:
      {% if value == null %}
        &nbsp;
      {% else %}
        {% if value > 0 %}&#9650;{% elsif value < 0 %}&#9660;{% else %}&#9644;{% endif %} {{ value | times: 100 | round: 1 }}%
      {% endif %} ;;
  }

  measure: win_lostisrank {
    group_label: "Search V2"
    label: "Lost IS (Rank)"
    description: "Lost IS (rank) over the current comparison window. Search publishers only (Google Ads, Microsoft Ads)."
    type: number
    sql: ${cmp_coverage_rank_current} ;;
    html: {{ value | times: 100 | round: 1 }}% ;;
  }

  measure: win_lostisrank_prior {
    group_label: "Search V2"
    label: "Lost IS (Rank), Comparison"
    description: "Lost IS (rank) over the comparison window. Search publishers only (Google Ads, Microsoft Ads)."
    type: number
    sql: ${cmp_coverage_rank_prior} ;;
    html: {{ value | times: 100 | round: 1 }}% ;;
  }

  measure: win_lostisrank_delta_pct {
    group_label: "Search V2"
    label: "Lost IS (Rank), Vs Comparison"
    description: "Percent change in Lost IS (rank) against the comparison window. Search publishers only (Google Ads, Microsoft Ads)."
    type: number
    sql: (${cmp_coverage_rank_current} - ${cmp_coverage_rank_prior}) / NULLIF(${cmp_coverage_rank_prior}, 0) ;;
    html:
      {% if value == null %}
        &nbsp;
      {% else %}
        {% if value > 0 %}&#9650;{% elsif value < 0 %}&#9660;{% else %}&#9644;{% endif %} {{ value | times: 100 | round: 1 }}%
      {% endif %} ;;
  }

  measure: win_lostisbudget {
    group_label: "Search V2"
    label: "Lost IS (Budget)"
    description: "Lost IS (budget) over the current comparison window. Search publishers only (Google Ads, Microsoft Ads)."
    type: number
    sql: ${cmp_coverage_budget_current} ;;
    html: {{ value | times: 100 | round: 1 }}% ;;
  }

  measure: win_lostisbudget_prior {
    group_label: "Search V2"
    label: "Lost IS (Budget), Comparison"
    description: "Lost IS (budget) over the comparison window. Search publishers only (Google Ads, Microsoft Ads)."
    type: number
    sql: ${cmp_coverage_budget_prior} ;;
    html: {{ value | times: 100 | round: 1 }}% ;;
  }

  measure: win_lostisbudget_delta_pct {
    group_label: "Search V2"
    label: "Lost IS (Budget), Vs Comparison"
    description: "Percent change in Lost IS (budget) against the comparison window. Search publishers only (Google Ads, Microsoft Ads)."
    type: number
    sql: (${cmp_coverage_budget_current} - ${cmp_coverage_budget_prior}) / NULLIF(${cmp_coverage_budget_prior}, 0) ;;
    html:
      {% if value == null %}
        &nbsp;
      {% else %}
        {% if value > 0 %}&#9650;{% elsif value < 0 %}&#9660;{% else %}&#9644;{% endif %} {{ value | times: 100 | round: 1 }}%
      {% endif %} ;;
  }

  measure: win_clickshare {
    group_label: "Search V2"
    label: "Click Share"
    description: "Click share over the current comparison window. Search publishers only (Google Ads, Microsoft Ads)."
    type: number
    sql: ${cmp_click_share_current} ;;
    html: {{ value | times: 100 | round: 1 }}% ;;
  }

  measure: win_clickshare_prior {
    group_label: "Search V2"
    label: "Click Share, Comparison"
    description: "Click share over the comparison window. Search publishers only (Google Ads, Microsoft Ads)."
    type: number
    sql: ${cmp_click_share_prior} ;;
    html: {{ value | times: 100 | round: 1 }}% ;;
  }

  measure: win_clickshare_delta_pct {
    group_label: "Search V2"
    label: "Click Share, Vs Comparison"
    description: "Percent change in Click share against the comparison window. Search publishers only (Google Ads, Microsoft Ads)."
    type: number
    sql: (${cmp_click_share_current} - ${cmp_click_share_prior}) / NULLIF(${cmp_click_share_prior}, 0) ;;
    html:
      {% if value == null %}
        &nbsp;
      {% else %}
        {% if value > 0 %}&#9650;{% elsif value < 0 %}&#9660;{% else %}&#9644;{% endif %} {{ value | times: 100 | round: 1 }}%
      {% endif %} ;;
  }

  # --------------------------------------------------------------------------
  # Performance snapshot: six cards remapped by one "Metric set" control.
  #
  # Each slot keeps its own `kpi_N_selector` parameter whose allowed_values are
  # the SET names but whose labels are the METRIC names, so the card title reads
  # "CPA" rather than "Core". Every card element listens the single "Metric set"
  # dashboard filter into its own slot parameter.
  #
  # The prototype's Coverage set ends with top-of-page rate and absolute-top
  # rate; neither column exists here, so those two slots carry click share and
  # spend instead.
  # --------------------------------------------------------------------------

  parameter: metric_set_selector {
    group_label: "Dashboard Controls"
    label: "Metric Set"
    description: "Which six KPIs the Performance snapshot cards show."
    type: string
    default_value: "core"
    allowed_value: { label: "Core"       value: "core" }
    allowed_value: { label: "Traffic"    value: "traffic" }
    allowed_value: { label: "Conversion" value: "conversion" }
    allowed_value: { label: "Value"      value: "value" }
    allowed_value: { label: "Coverage"   value: "coverage" }
  }

  parameter: kpi_1_selector {
    group_label: "Dashboard Controls"
    label: "KPI 1"
    description: "Card 1 of the Performance snapshot. Driven by the shared 'Metric set' filter."
    type: string
    default_value: "core"
    allowed_value: { label: "Spend"       value: "core" }
    allowed_value: { label: "Spend"       value: "traffic" }
    allowed_value: { label: "Clicks"      value: "conversion" }
    allowed_value: { label: "Spend"       value: "value" }
    allowed_value: { label: "Search Impr. Share" value: "coverage" }
  }

  measure: kpi_1 {
    group_label: "Search V2"
    label_from_parameter: kpi_1_selector
    description: "Performance snapshot card 1, over the current window."
    type: number
    sql:
      {% if kpi_1_selector._parameter_value == "'core'" %} ${cmp_cost_current}
      {% elsif kpi_1_selector._parameter_value == "'traffic'" %} ${cmp_cost_current}
      {% elsif kpi_1_selector._parameter_value == "'conversion'" %} ${cmp_clicks_current}
      {% elsif kpi_1_selector._parameter_value == "'value'" %} ${cmp_cost_current}
      {% else %} ${cmp_coverage_is_current}
      {% endif %} ;;
    html:
      {% if value == null %}&#8709;
      {% elsif kpi_1_selector._parameter_value == "'core'"
         or kpi_1_selector._parameter_value == "'traffic'"
         or kpi_1_selector._parameter_value == "'value'" %}
        {% if value >= 1000000000 or value <= -1000000000 %}&#36;{{ value | divided_by: 1000000000.0 | round: 2 }}B{% elsif value >= 1000000 or value <= -1000000 %}&#36;{{ value | divided_by: 1000000.0 | round: 1 }}M{% elsif value >= 1000 or value <= -1000 %}&#36;{{ value | divided_by: 1000.0 | round: 0 }}K{% else %}&#36;{{ value | round: 0 }}{% endif %}
      {% elsif kpi_1_selector._parameter_value == "'conversion'" %}
        {% if value >= 1000000000 or value <= -1000000000 %}{{ value | divided_by: 1000000000.0 | round: 2 }}B{% elsif value >= 1000000 or value <= -1000000 %}{{ value | divided_by: 1000000.0 | round: 2 }}M{% elsif value >= 10000 or value <= -10000 %}{{ value | divided_by: 1000.0 | round: 0 }}K{% elsif value >= 1000 or value <= -1000 %}{{ value | divided_by: 1000.0 | round: 1 }}K{% else %}{{ value | round: 0 }}{% endif %}
      {% elsif kpi_1_selector._parameter_value == "'coverage'" %}
        {{ value | times: 100 | round: 1 }}%
      {% else %}
        {{ rendered_value }}
      {% endif %} ;;
  }

  measure: kpi_1_prior {
    group_label: "Search V2"
    label: "Comparison"
    description: "Performance snapshot card 1, over the comparison window."
    type: number
    sql:
      {% if kpi_1_selector._parameter_value == "'core'" %} ${cmp_cost_prior}
      {% elsif kpi_1_selector._parameter_value == "'traffic'" %} ${cmp_cost_prior}
      {% elsif kpi_1_selector._parameter_value == "'conversion'" %} ${cmp_clicks_prior}
      {% elsif kpi_1_selector._parameter_value == "'value'" %} ${cmp_cost_prior}
      {% else %} ${cmp_coverage_is_prior}
      {% endif %} ;;
    html:
      {% if value == null %}&#8709;
      {% elsif kpi_1_selector._parameter_value == "'core'"
         or kpi_1_selector._parameter_value == "'traffic'"
         or kpi_1_selector._parameter_value == "'value'" %}
        {% if value >= 1000000000 or value <= -1000000000 %}&#36;{{ value | divided_by: 1000000000.0 | round: 2 }}B{% elsif value >= 1000000 or value <= -1000000 %}&#36;{{ value | divided_by: 1000000.0 | round: 1 }}M{% elsif value >= 1000 or value <= -1000 %}&#36;{{ value | divided_by: 1000.0 | round: 0 }}K{% else %}&#36;{{ value | round: 0 }}{% endif %}
      {% elsif kpi_1_selector._parameter_value == "'conversion'" %}
        {% if value >= 1000000000 or value <= -1000000000 %}{{ value | divided_by: 1000000000.0 | round: 2 }}B{% elsif value >= 1000000 or value <= -1000000 %}{{ value | divided_by: 1000000.0 | round: 2 }}M{% elsif value >= 10000 or value <= -10000 %}{{ value | divided_by: 1000.0 | round: 0 }}K{% elsif value >= 1000 or value <= -1000 %}{{ value | divided_by: 1000.0 | round: 1 }}K{% else %}{{ value | round: 0 }}{% endif %}
      {% elsif kpi_1_selector._parameter_value == "'coverage'" %}
        {{ value | times: 100 | round: 1 }}%
      {% else %}
        {{ rendered_value }}
      {% endif %} ;;
  }

  measure: kpi_1_delta_pct {
    group_label: "Search V2"
    label: "Vs Comparison"
    description: "Performance snapshot card 1, percent change against the comparison window."
    type: number
    sql:
      {% if kpi_1_selector._parameter_value == "'core'" %} (${cmp_cost_current} - ${cmp_cost_prior}) / NULLIF(${cmp_cost_prior}, 0)
      {% elsif kpi_1_selector._parameter_value == "'traffic'" %} (${cmp_cost_current} - ${cmp_cost_prior}) / NULLIF(${cmp_cost_prior}, 0)
      {% elsif kpi_1_selector._parameter_value == "'conversion'" %} (${cmp_clicks_current} - ${cmp_clicks_prior}) / NULLIF(${cmp_clicks_prior}, 0)
      {% elsif kpi_1_selector._parameter_value == "'value'" %} (${cmp_cost_current} - ${cmp_cost_prior}) / NULLIF(${cmp_cost_prior}, 0)
      {% else %} (${cmp_coverage_is_current} - ${cmp_coverage_is_prior}) / NULLIF(${cmp_coverage_is_prior}, 0)
      {% endif %} ;;
    html:
      {% if comparison_mode._parameter_value == "'none'" %}
        no comparison
      {% elsif value == null %}
        &nbsp;
      {% else %}
        {% if value > 0 %}&#9650;{% elsif value < 0 %}&#9660;{% else %}&#9644;{% endif %} {{ value | times: 100 | round: 1 }}%
      {% endif %} ;;
  }

  parameter: kpi_2_selector {
    group_label: "Dashboard Controls"
    label: "KPI 2"
    description: "Card 2 of the Performance snapshot. Driven by the shared 'Metric set' filter."
    type: string
    default_value: "core"
    allowed_value: { label: "Clicks"             value: "core" }
    allowed_value: { label: "Impressions"        value: "traffic" }
    allowed_value: { label: "Conversions"        value: "conversion" }
    allowed_value: { label: "Revenue"            value: "value" }
    allowed_value: { label: "Lost IS (Rank)" value: "coverage" }
  }

  measure: kpi_2 {
    group_label: "Search V2"
    label_from_parameter: kpi_2_selector
    description: "Performance snapshot card 2, over the current window."
    type: number
    sql:
      {% if kpi_2_selector._parameter_value == "'core'" %} ${cmp_clicks_current}
      {% elsif kpi_2_selector._parameter_value == "'traffic'" %} ${cmp_impressions_current}
      {% elsif kpi_2_selector._parameter_value == "'conversion'" %} ${cmp_conversions_current}
      {% elsif kpi_2_selector._parameter_value == "'value'" %} ${cmp_revenue_current}
      {% else %} ${cmp_coverage_rank_current}
      {% endif %} ;;
    html:
      {% if value == null %}&#8709;
      {% elsif kpi_2_selector._parameter_value == "'value'" %}
        {% if value >= 1000000000 or value <= -1000000000 %}&#36;{{ value | divided_by: 1000000000.0 | round: 2 }}B{% elsif value >= 1000000 or value <= -1000000 %}&#36;{{ value | divided_by: 1000000.0 | round: 1 }}M{% elsif value >= 1000 or value <= -1000 %}&#36;{{ value | divided_by: 1000.0 | round: 0 }}K{% else %}&#36;{{ value | round: 0 }}{% endif %}
      {% elsif kpi_2_selector._parameter_value == "'core'"
         or kpi_2_selector._parameter_value == "'traffic'"
         or kpi_2_selector._parameter_value == "'conversion'" %}
        {% if value >= 1000000000 or value <= -1000000000 %}{{ value | divided_by: 1000000000.0 | round: 2 }}B{% elsif value >= 1000000 or value <= -1000000 %}{{ value | divided_by: 1000000.0 | round: 2 }}M{% elsif value >= 10000 or value <= -10000 %}{{ value | divided_by: 1000.0 | round: 0 }}K{% elsif value >= 1000 or value <= -1000 %}{{ value | divided_by: 1000.0 | round: 1 }}K{% else %}{{ value | round: 0 }}{% endif %}
      {% elsif kpi_2_selector._parameter_value == "'coverage'" %}
        {{ value | times: 100 | round: 1 }}%
      {% else %}
        {{ rendered_value }}
      {% endif %} ;;
  }

  measure: kpi_2_prior {
    group_label: "Search V2"
    label: "Comparison"
    description: "Performance snapshot card 2, over the comparison window."
    type: number
    sql:
      {% if kpi_2_selector._parameter_value == "'core'" %} ${cmp_clicks_prior}
      {% elsif kpi_2_selector._parameter_value == "'traffic'" %} ${cmp_impressions_prior}
      {% elsif kpi_2_selector._parameter_value == "'conversion'" %} ${cmp_conversions_prior}
      {% elsif kpi_2_selector._parameter_value == "'value'" %} ${cmp_revenue_prior}
      {% else %} ${cmp_coverage_rank_prior}
      {% endif %} ;;
    html:
      {% if value == null %}&#8709;
      {% elsif kpi_2_selector._parameter_value == "'value'" %}
        {% if value >= 1000000000 or value <= -1000000000 %}&#36;{{ value | divided_by: 1000000000.0 | round: 2 }}B{% elsif value >= 1000000 or value <= -1000000 %}&#36;{{ value | divided_by: 1000000.0 | round: 1 }}M{% elsif value >= 1000 or value <= -1000 %}&#36;{{ value | divided_by: 1000.0 | round: 0 }}K{% else %}&#36;{{ value | round: 0 }}{% endif %}
      {% elsif kpi_2_selector._parameter_value == "'core'"
         or kpi_2_selector._parameter_value == "'traffic'"
         or kpi_2_selector._parameter_value == "'conversion'" %}
        {% if value >= 1000000000 or value <= -1000000000 %}{{ value | divided_by: 1000000000.0 | round: 2 }}B{% elsif value >= 1000000 or value <= -1000000 %}{{ value | divided_by: 1000000.0 | round: 2 }}M{% elsif value >= 10000 or value <= -10000 %}{{ value | divided_by: 1000.0 | round: 0 }}K{% elsif value >= 1000 or value <= -1000 %}{{ value | divided_by: 1000.0 | round: 1 }}K{% else %}{{ value | round: 0 }}{% endif %}
      {% elsif kpi_2_selector._parameter_value == "'coverage'" %}
        {{ value | times: 100 | round: 1 }}%
      {% else %}
        {{ rendered_value }}
      {% endif %} ;;
  }

  measure: kpi_2_delta_pct {
    group_label: "Search V2"
    label: "Vs Comparison"
    description: "Performance snapshot card 2, percent change against the comparison window."
    type: number
    sql:
      {% if kpi_2_selector._parameter_value == "'core'" %} (${cmp_clicks_current} - ${cmp_clicks_prior}) / NULLIF(${cmp_clicks_prior}, 0)
      {% elsif kpi_2_selector._parameter_value == "'traffic'" %} (${cmp_impressions_current} - ${cmp_impressions_prior}) / NULLIF(${cmp_impressions_prior}, 0)
      {% elsif kpi_2_selector._parameter_value == "'conversion'" %} (${cmp_conversions_current} - ${cmp_conversions_prior}) / NULLIF(${cmp_conversions_prior}, 0)
      {% elsif kpi_2_selector._parameter_value == "'value'" %} (${cmp_revenue_current} - ${cmp_revenue_prior}) / NULLIF(${cmp_revenue_prior}, 0)
      {% else %} (${cmp_coverage_rank_current} - ${cmp_coverage_rank_prior}) / NULLIF(${cmp_coverage_rank_prior}, 0)
      {% endif %} ;;
    html:
      {% if comparison_mode._parameter_value == "'none'" %}
        no comparison
      {% elsif value == null %}
        &nbsp;
      {% else %}
        {% if value > 0 %}&#9650;{% elsif value < 0 %}&#9660;{% else %}&#9644;{% endif %} {{ value | times: 100 | round: 1 }}%
      {% endif %} ;;
  }

  parameter: kpi_3_selector {
    group_label: "Dashboard Controls"
    label: "KPI 3"
    description: "Card 3 of the Performance snapshot. Driven by the shared 'Metric set' filter."
    type: string
    default_value: "core"
    allowed_value: { label: "Conversions"    value: "core" }
    allowed_value: { label: "Clicks"         value: "traffic" }
    allowed_value: { label: "Conv. Rate"     value: "conversion" }
    allowed_value: { label: "ROAS"           value: "value" }
    allowed_value: { label: "Lost IS (Budget)" value: "coverage" }
  }

  measure: kpi_3 {
    group_label: "Search V2"
    label_from_parameter: kpi_3_selector
    description: "Performance snapshot card 3, over the current window."
    type: number
    sql:
      {% if kpi_3_selector._parameter_value == "'core'" %} ${cmp_conversions_current}
      {% elsif kpi_3_selector._parameter_value == "'traffic'" %} ${cmp_clicks_current}
      {% elsif kpi_3_selector._parameter_value == "'conversion'" %} ${cmp_convrate_current}
      {% elsif kpi_3_selector._parameter_value == "'value'" %} ${cmp_roas_current}
      {% else %} ${cmp_coverage_budget_current}
      {% endif %} ;;
    html:
      {% if value == null %}&#8709;
      {% elsif kpi_3_selector._parameter_value == "'core'"
         or kpi_3_selector._parameter_value == "'traffic'" %}
        {% if value >= 1000000000 or value <= -1000000000 %}{{ value | divided_by: 1000000000.0 | round: 2 }}B{% elsif value >= 1000000 or value <= -1000000 %}{{ value | divided_by: 1000000.0 | round: 2 }}M{% elsif value >= 10000 or value <= -10000 %}{{ value | divided_by: 1000.0 | round: 0 }}K{% elsif value >= 1000 or value <= -1000 %}{{ value | divided_by: 1000.0 | round: 1 }}K{% else %}{{ value | round: 0 }}{% endif %}
      {% elsif kpi_3_selector._parameter_value == "'coverage'" %}
        {{ value | times: 100 | round: 1 }}%
      {% elsif kpi_3_selector._parameter_value == "'conversion'" %}
        {{ value | times: 100 | round: 2 }}%
      {% elsif kpi_3_selector._parameter_value == "'value'" %}
        &#36;{{ value | round: 2 }}
      {% else %}
        {{ rendered_value }}
      {% endif %} ;;
  }

  measure: kpi_3_prior {
    group_label: "Search V2"
    label: "Comparison"
    description: "Performance snapshot card 3, over the comparison window."
    type: number
    sql:
      {% if kpi_3_selector._parameter_value == "'core'" %} ${cmp_conversions_prior}
      {% elsif kpi_3_selector._parameter_value == "'traffic'" %} ${cmp_clicks_prior}
      {% elsif kpi_3_selector._parameter_value == "'conversion'" %} ${cmp_convrate_prior}
      {% elsif kpi_3_selector._parameter_value == "'value'" %} ${cmp_roas_prior}
      {% else %} ${cmp_coverage_budget_prior}
      {% endif %} ;;
    html:
      {% if value == null %}&#8709;
      {% elsif kpi_3_selector._parameter_value == "'core'"
         or kpi_3_selector._parameter_value == "'traffic'" %}
        {% if value >= 1000000000 or value <= -1000000000 %}{{ value | divided_by: 1000000000.0 | round: 2 }}B{% elsif value >= 1000000 or value <= -1000000 %}{{ value | divided_by: 1000000.0 | round: 2 }}M{% elsif value >= 10000 or value <= -10000 %}{{ value | divided_by: 1000.0 | round: 0 }}K{% elsif value >= 1000 or value <= -1000 %}{{ value | divided_by: 1000.0 | round: 1 }}K{% else %}{{ value | round: 0 }}{% endif %}
      {% elsif kpi_3_selector._parameter_value == "'coverage'" %}
        {{ value | times: 100 | round: 1 }}%
      {% elsif kpi_3_selector._parameter_value == "'conversion'" %}
        {{ value | times: 100 | round: 2 }}%
      {% elsif kpi_3_selector._parameter_value == "'value'" %}
        &#36;{{ value | round: 2 }}
      {% else %}
        {{ rendered_value }}
      {% endif %} ;;
  }

  measure: kpi_3_delta_pct {
    group_label: "Search V2"
    label: "Vs Comparison"
    description: "Performance snapshot card 3, percent change against the comparison window."
    type: number
    sql:
      {% if kpi_3_selector._parameter_value == "'core'" %} (${cmp_conversions_current} - ${cmp_conversions_prior}) / NULLIF(${cmp_conversions_prior}, 0)
      {% elsif kpi_3_selector._parameter_value == "'traffic'" %} (${cmp_clicks_current} - ${cmp_clicks_prior}) / NULLIF(${cmp_clicks_prior}, 0)
      {% elsif kpi_3_selector._parameter_value == "'conversion'" %} (${cmp_convrate_current} - ${cmp_convrate_prior}) / NULLIF(${cmp_convrate_prior}, 0)
      {% elsif kpi_3_selector._parameter_value == "'value'" %} (${cmp_roas_current} - ${cmp_roas_prior}) / NULLIF(${cmp_roas_prior}, 0)
      {% else %} (${cmp_coverage_budget_current} - ${cmp_coverage_budget_prior}) / NULLIF(${cmp_coverage_budget_prior}, 0)
      {% endif %} ;;
    html:
      {% if comparison_mode._parameter_value == "'none'" %}
        no comparison
      {% elsif value == null %}
        &nbsp;
      {% else %}
        {% if value > 0 %}&#9650;{% elsif value < 0 %}&#9660;{% else %}&#9644;{% endif %} {{ value | times: 100 | round: 1 }}%
      {% endif %} ;;
  }

  parameter: kpi_4_selector {
    group_label: "Dashboard Controls"
    label: "KPI 4"
    description: "Card 4 of the Performance snapshot. Driven by the shared 'Metric set' filter."
    type: string
    default_value: "core"
    allowed_value: { label: "CPA"              value: "core" }
    allowed_value: { label: "CTR"              value: "traffic" }
    allowed_value: { label: "CPA"              value: "conversion" }
    allowed_value: { label: "Conversions"      value: "value" }
    allowed_value: { label: "Click Share" value: "coverage" }
  }

  measure: kpi_4 {
    group_label: "Search V2"
    label_from_parameter: kpi_4_selector
    description: "Performance snapshot card 4, over the current window."
    type: number
    sql:
      {% if kpi_4_selector._parameter_value == "'core'" %} ${cmp_cpa_current}
      {% elsif kpi_4_selector._parameter_value == "'traffic'" %} ${cmp_ctr_current}
      {% elsif kpi_4_selector._parameter_value == "'conversion'" %} ${cmp_cpa_current}
      {% elsif kpi_4_selector._parameter_value == "'value'" %} ${cmp_conversions_current}
      {% else %} ${cmp_click_share_current}
      {% endif %} ;;
    html:
      {% if value == null %}&#8709;
      {% elsif kpi_4_selector._parameter_value == "'core'"
         or kpi_4_selector._parameter_value == "'conversion'" %}
        &#36;{{ value | round: 2 }}
      {% elsif kpi_4_selector._parameter_value == "'value'" %}
        {% if value >= 1000000000 or value <= -1000000000 %}{{ value | divided_by: 1000000000.0 | round: 2 }}B{% elsif value >= 1000000 or value <= -1000000 %}{{ value | divided_by: 1000000.0 | round: 2 }}M{% elsif value >= 10000 or value <= -10000 %}{{ value | divided_by: 1000.0 | round: 0 }}K{% elsif value >= 1000 or value <= -1000 %}{{ value | divided_by: 1000.0 | round: 1 }}K{% else %}{{ value | round: 0 }}{% endif %}
      {% elsif kpi_4_selector._parameter_value == "'coverage'" %}
        {{ value | times: 100 | round: 1 }}%
      {% elsif kpi_4_selector._parameter_value == "'traffic'" %}
        {{ value | times: 100 | round: 2 }}%
      {% else %}
        {{ rendered_value }}
      {% endif %} ;;
  }

  measure: kpi_4_prior {
    group_label: "Search V2"
    label: "Comparison"
    description: "Performance snapshot card 4, over the comparison window."
    type: number
    sql:
      {% if kpi_4_selector._parameter_value == "'core'" %} ${cmp_cpa_prior}
      {% elsif kpi_4_selector._parameter_value == "'traffic'" %} ${cmp_ctr_prior}
      {% elsif kpi_4_selector._parameter_value == "'conversion'" %} ${cmp_cpa_prior}
      {% elsif kpi_4_selector._parameter_value == "'value'" %} ${cmp_conversions_prior}
      {% else %} ${cmp_click_share_prior}
      {% endif %} ;;
    html:
      {% if value == null %}&#8709;
      {% elsif kpi_4_selector._parameter_value == "'core'"
         or kpi_4_selector._parameter_value == "'conversion'" %}
        &#36;{{ value | round: 2 }}
      {% elsif kpi_4_selector._parameter_value == "'value'" %}
        {% if value >= 1000000000 or value <= -1000000000 %}{{ value | divided_by: 1000000000.0 | round: 2 }}B{% elsif value >= 1000000 or value <= -1000000 %}{{ value | divided_by: 1000000.0 | round: 2 }}M{% elsif value >= 10000 or value <= -10000 %}{{ value | divided_by: 1000.0 | round: 0 }}K{% elsif value >= 1000 or value <= -1000 %}{{ value | divided_by: 1000.0 | round: 1 }}K{% else %}{{ value | round: 0 }}{% endif %}
      {% elsif kpi_4_selector._parameter_value == "'coverage'" %}
        {{ value | times: 100 | round: 1 }}%
      {% elsif kpi_4_selector._parameter_value == "'traffic'" %}
        {{ value | times: 100 | round: 2 }}%
      {% else %}
        {{ rendered_value }}
      {% endif %} ;;
  }

  measure: kpi_4_delta_pct {
    group_label: "Search V2"
    label: "Vs Comparison"
    description: "Performance snapshot card 4, percent change against the comparison window."
    type: number
    sql:
      {% if kpi_4_selector._parameter_value == "'core'" %} (${cmp_cpa_current} - ${cmp_cpa_prior}) / NULLIF(${cmp_cpa_prior}, 0)
      {% elsif kpi_4_selector._parameter_value == "'traffic'" %} (${cmp_ctr_current} - ${cmp_ctr_prior}) / NULLIF(${cmp_ctr_prior}, 0)
      {% elsif kpi_4_selector._parameter_value == "'conversion'" %} (${cmp_cpa_current} - ${cmp_cpa_prior}) / NULLIF(${cmp_cpa_prior}, 0)
      {% elsif kpi_4_selector._parameter_value == "'value'" %} (${cmp_conversions_current} - ${cmp_conversions_prior}) / NULLIF(${cmp_conversions_prior}, 0)
      {% else %} (${cmp_click_share_current} - ${cmp_click_share_prior}) / NULLIF(${cmp_click_share_prior}, 0)
      {% endif %} ;;
    html:
      {% if comparison_mode._parameter_value == "'none'" %}
        no comparison
      {% elsif value == null %}
        &nbsp;
      {% else %}
        {% if value > 0 %}&#9650;{% elsif value < 0 %}&#9660;{% else %}&#9644;{% endif %} {{ value | times: 100 | round: 1 }}%
      {% endif %} ;;
  }

  parameter: kpi_5_selector {
    group_label: "Dashboard Controls"
    label: "KPI 5"
    description: "Card 5 of the Performance snapshot. Driven by the shared 'Metric set' filter."
    type: string
    default_value: "core"
    allowed_value: { label: "ROAS"          value: "core" }
    allowed_value: { label: "CPC"           value: "traffic" }
    allowed_value: { label: "View-Through Conv."         value: "conversion" }
    allowed_value: { label: "Value / Conv." value: "value" }
    allowed_value: { label: "Impressions"   value: "coverage" }
  }

  measure: kpi_5 {
    group_label: "Search V2"
    label_from_parameter: kpi_5_selector
    description: "Performance snapshot card 5, over the current window."
    type: number
    sql:
      {% if kpi_5_selector._parameter_value == "'core'" %} ${cmp_roas_current}
      {% elsif kpi_5_selector._parameter_value == "'traffic'" %} ${cmp_cpc_current}
      {% elsif kpi_5_selector._parameter_value == "'conversion'" %} ${cmp_view_through_conversions_current}
      {% elsif kpi_5_selector._parameter_value == "'value'" %} ${cmp_aov_current}
      {% else %} ${cmp_impressions_current}
      {% endif %} ;;
    html:
      {% if value == null %}&#8709;
      {% elsif kpi_5_selector._parameter_value == "'conversion'" %}
        {% if value >= 1000000000 or value <= -1000000000 %}{{ value | divided_by: 1000000000.0 | round: 2 }}B{% elsif value >= 1000000 or value <= -1000000 %}{{ value | divided_by: 1000000.0 | round: 2 }}M{% elsif value >= 10000 or value <= -10000 %}{{ value | divided_by: 1000.0 | round: 0 }}K{% elsif value >= 1000 or value <= -1000 %}{{ value | divided_by: 1000.0 | round: 1 }}K{% else %}{{ value | round: 0 }}{% endif %}
      {% elsif kpi_5_selector._parameter_value == "'traffic'"
         or kpi_5_selector._parameter_value == "'value'" %}
        &#36;{{ value | round: 2 }}
      {% elsif kpi_5_selector._parameter_value == "'coverage'" %}
        {% if value >= 1000000000 or value <= -1000000000 %}{{ value | divided_by: 1000000000.0 | round: 2 }}B{% elsif value >= 1000000 or value <= -1000000 %}{{ value | divided_by: 1000000.0 | round: 2 }}M{% elsif value >= 10000 or value <= -10000 %}{{ value | divided_by: 1000.0 | round: 0 }}K{% elsif value >= 1000 or value <= -1000 %}{{ value | divided_by: 1000.0 | round: 1 }}K{% else %}{{ value | round: 0 }}{% endif %}
      {% elsif kpi_5_selector._parameter_value == "'core'" %}
        &#36;{{ value | round: 2 }}
      {% else %}
        {{ rendered_value }}
      {% endif %} ;;
  }

  measure: kpi_5_prior {
    group_label: "Search V2"
    label: "Comparison"
    description: "Performance snapshot card 5, over the comparison window."
    type: number
    sql:
      {% if kpi_5_selector._parameter_value == "'core'" %} ${cmp_roas_prior}
      {% elsif kpi_5_selector._parameter_value == "'traffic'" %} ${cmp_cpc_prior}
      {% elsif kpi_5_selector._parameter_value == "'conversion'" %} ${cmp_view_through_conversions_prior}
      {% elsif kpi_5_selector._parameter_value == "'value'" %} ${cmp_aov_prior}
      {% else %} ${cmp_impressions_prior}
      {% endif %} ;;
    html:
      {% if value == null %}&#8709;
      {% elsif kpi_5_selector._parameter_value == "'conversion'" %}
        {% if value >= 1000000000 or value <= -1000000000 %}{{ value | divided_by: 1000000000.0 | round: 2 }}B{% elsif value >= 1000000 or value <= -1000000 %}{{ value | divided_by: 1000000.0 | round: 2 }}M{% elsif value >= 10000 or value <= -10000 %}{{ value | divided_by: 1000.0 | round: 0 }}K{% elsif value >= 1000 or value <= -1000 %}{{ value | divided_by: 1000.0 | round: 1 }}K{% else %}{{ value | round: 0 }}{% endif %}
      {% elsif kpi_5_selector._parameter_value == "'traffic'"
         or kpi_5_selector._parameter_value == "'value'" %}
        &#36;{{ value | round: 2 }}
      {% elsif kpi_5_selector._parameter_value == "'coverage'" %}
        {% if value >= 1000000000 or value <= -1000000000 %}{{ value | divided_by: 1000000000.0 | round: 2 }}B{% elsif value >= 1000000 or value <= -1000000 %}{{ value | divided_by: 1000000.0 | round: 2 }}M{% elsif value >= 10000 or value <= -10000 %}{{ value | divided_by: 1000.0 | round: 0 }}K{% elsif value >= 1000 or value <= -1000 %}{{ value | divided_by: 1000.0 | round: 1 }}K{% else %}{{ value | round: 0 }}{% endif %}
      {% elsif kpi_5_selector._parameter_value == "'core'" %}
        &#36;{{ value | round: 2 }}
      {% else %}
        {{ rendered_value }}
      {% endif %} ;;
  }

  measure: kpi_5_delta_pct {
    group_label: "Search V2"
    label: "Vs Comparison"
    description: "Performance snapshot card 5, percent change against the comparison window."
    type: number
    sql:
      {% if kpi_5_selector._parameter_value == "'core'" %} (${cmp_roas_current} - ${cmp_roas_prior}) / NULLIF(${cmp_roas_prior}, 0)
      {% elsif kpi_5_selector._parameter_value == "'traffic'" %} (${cmp_cpc_current} - ${cmp_cpc_prior}) / NULLIF(${cmp_cpc_prior}, 0)
      {% elsif kpi_5_selector._parameter_value == "'conversion'" %} (${cmp_view_through_conversions_current} - ${cmp_view_through_conversions_prior}) / NULLIF(${cmp_view_through_conversions_prior}, 0)
      {% elsif kpi_5_selector._parameter_value == "'value'" %} (${cmp_aov_current} - ${cmp_aov_prior}) / NULLIF(${cmp_aov_prior}, 0)
      {% else %} (${cmp_impressions_current} - ${cmp_impressions_prior}) / NULLIF(${cmp_impressions_prior}, 0)
      {% endif %} ;;
    html:
      {% if comparison_mode._parameter_value == "'none'" %}
        no comparison
      {% elsif value == null %}
        &nbsp;
      {% else %}
        {% if value > 0 %}&#9650;{% elsif value < 0 %}&#9660;{% else %}&#9644;{% endif %} {{ value | times: 100 | round: 1 }}%
      {% endif %} ;;
  }

  parameter: kpi_6_selector {
    group_label: "Dashboard Controls"
    label: "KPI 6"
    description: "Card 6 of the Performance snapshot. Driven by the shared 'Metric set' filter."
    type: string
    default_value: "core"
    allowed_value: { label: "Search Impr. Share" value: "core" }
    allowed_value: { label: "CPM" value: "traffic" }
    allowed_value: { label: "Spend"            value: "conversion" }
    allowed_value: { label: "CPA"                value: "value" }
    allowed_value: { label: "Clicks"              value: "coverage" }
  }

  measure: kpi_6 {
    group_label: "Search V2"
    label_from_parameter: kpi_6_selector
    description: "Performance snapshot card 6, over the current window."
    type: number
    sql:
      {% if kpi_6_selector._parameter_value == "'core'" %} ${cmp_coverage_is_current}
      {% elsif kpi_6_selector._parameter_value == "'traffic'" %} ${cmp_cpm_current}
      {% elsif kpi_6_selector._parameter_value == "'conversion'" %} ${cmp_cost_current}
      {% elsif kpi_6_selector._parameter_value == "'value'" %} ${cmp_cpa_current}
      {% else %} ${cmp_clicks_current}
      {% endif %} ;;
    html:
      {% if value == null %}&#8709;
      {% elsif kpi_6_selector._parameter_value == "'conversion'" %}
        {% if value >= 1000000000 or value <= -1000000000 %}&#36;{{ value | divided_by: 1000000000.0 | round: 2 }}B{% elsif value >= 1000000 or value <= -1000000 %}&#36;{{ value | divided_by: 1000000.0 | round: 1 }}M{% elsif value >= 1000 or value <= -1000 %}&#36;{{ value | divided_by: 1000.0 | round: 0 }}K{% else %}&#36;{{ value | round: 0 }}{% endif %}
      {% elsif kpi_6_selector._parameter_value == "'value'" %}
        &#36;{{ value | round: 2 }}
      {% elsif kpi_6_selector._parameter_value == "'core'" %}
        {{ value | times: 100 | round: 1 }}%
      {% elsif kpi_6_selector._parameter_value == "'coverage'" %}
        {% if value >= 1000000000 or value <= -1000000000 %}{{ value | divided_by: 1000000000.0 | round: 2 }}B{% elsif value >= 1000000 or value <= -1000000 %}{{ value | divided_by: 1000000.0 | round: 2 }}M{% elsif value >= 10000 or value <= -10000 %}{{ value | divided_by: 1000.0 | round: 0 }}K{% elsif value >= 1000 or value <= -1000 %}{{ value | divided_by: 1000.0 | round: 1 }}K{% else %}{{ value | round: 0 }}{% endif %}
      {% elsif kpi_6_selector._parameter_value == "'traffic'" %}
        &#36;{{ value | round: 2 }}
      {% else %}
        {{ rendered_value }}
      {% endif %} ;;
  }

  measure: kpi_6_prior {
    group_label: "Search V2"
    label: "Comparison"
    description: "Performance snapshot card 6, over the comparison window."
    type: number
    sql:
      {% if kpi_6_selector._parameter_value == "'core'" %} ${cmp_coverage_is_prior}
      {% elsif kpi_6_selector._parameter_value == "'traffic'" %} ${cmp_cpm_prior}
      {% elsif kpi_6_selector._parameter_value == "'conversion'" %} ${cmp_cost_prior}
      {% elsif kpi_6_selector._parameter_value == "'value'" %} ${cmp_cpa_prior}
      {% else %} ${cmp_clicks_prior}
      {% endif %} ;;
    html:
      {% if value == null %}&#8709;
      {% elsif kpi_6_selector._parameter_value == "'conversion'" %}
        {% if value >= 1000000000 or value <= -1000000000 %}&#36;{{ value | divided_by: 1000000000.0 | round: 2 }}B{% elsif value >= 1000000 or value <= -1000000 %}&#36;{{ value | divided_by: 1000000.0 | round: 1 }}M{% elsif value >= 1000 or value <= -1000 %}&#36;{{ value | divided_by: 1000.0 | round: 0 }}K{% else %}&#36;{{ value | round: 0 }}{% endif %}
      {% elsif kpi_6_selector._parameter_value == "'value'" %}
        &#36;{{ value | round: 2 }}
      {% elsif kpi_6_selector._parameter_value == "'core'" %}
        {{ value | times: 100 | round: 1 }}%
      {% elsif kpi_6_selector._parameter_value == "'coverage'" %}
        {% if value >= 1000000000 or value <= -1000000000 %}{{ value | divided_by: 1000000000.0 | round: 2 }}B{% elsif value >= 1000000 or value <= -1000000 %}{{ value | divided_by: 1000000.0 | round: 2 }}M{% elsif value >= 10000 or value <= -10000 %}{{ value | divided_by: 1000.0 | round: 0 }}K{% elsif value >= 1000 or value <= -1000 %}{{ value | divided_by: 1000.0 | round: 1 }}K{% else %}{{ value | round: 0 }}{% endif %}
      {% elsif kpi_6_selector._parameter_value == "'traffic'" %}
        &#36;{{ value | round: 2 }}
      {% else %}
        {{ rendered_value }}
      {% endif %} ;;
  }

  measure: kpi_6_delta_pct {
    group_label: "Search V2"
    label: "Vs Comparison"
    description: "Performance snapshot card 6, percent change against the comparison window."
    type: number
    sql:
      {% if kpi_6_selector._parameter_value == "'core'" %} (${cmp_coverage_is_current} - ${cmp_coverage_is_prior}) / NULLIF(${cmp_coverage_is_prior}, 0)
      {% elsif kpi_6_selector._parameter_value == "'traffic'" %} (${cmp_cpm_current} - ${cmp_cpm_prior}) / NULLIF(${cmp_cpm_prior}, 0)
      {% elsif kpi_6_selector._parameter_value == "'conversion'" %} (${cmp_cost_current} - ${cmp_cost_prior}) / NULLIF(${cmp_cost_prior}, 0)
      {% elsif kpi_6_selector._parameter_value == "'value'" %} (${cmp_cpa_current} - ${cmp_cpa_prior}) / NULLIF(${cmp_cpa_prior}, 0)
      {% else %} (${cmp_clicks_current} - ${cmp_clicks_prior}) / NULLIF(${cmp_clicks_prior}, 0)
      {% endif %} ;;
    html:
      {% if comparison_mode._parameter_value == "'none'" %}
        no comparison
      {% elsif value == null %}
        &nbsp;
      {% else %}
        {% if value > 0 %}&#9650;{% elsif value < 0 %}&#9660;{% else %}&#9644;{% endif %} {{ value | times: 100 | round: 1 }}%
      {% endif %} ;;
  }


  # ===========================================================================
  # Selected-conversion family
  #
  # Cost, impressions and clicks live only on the Static Metrics row; conversions
  # and revenue only on the conversion-type rows. So filtering a query by
  # conversion type would zero the cost and take CPA, ROAS, CTR and CPC with it.
  #
  # These measures carry the Conversion Type condition on the conversions and
  # revenue legs alone, and reuse cmp_cost_* and cmp_clicks_* untouched. The
  # pattern is cpa_filtered's, applied to the comparison-window family.
  #
  # With no conversion type selected the condition passes every row, so each of
  # these returns exactly what its win_* twin returns.
  # ===========================================================================

  measure: cmp_conversions_sel_current {
    hidden: yes
    type: sum
    sql: ${total_conversions} ;;
    filters: [in_cmp_current: "yes", conversion_type_matches_filter: "yes"]
  }

  measure: cmp_conversions_sel_prior {
    hidden: yes
    type: sum
    sql: ${total_conversions} ;;
    filters: [in_cmp_prior: "yes", conversion_type_matches_filter: "yes"]
  }

  measure: cmp_revenue_sel_current {
    hidden: yes
    type: sum
    sql: ${revenue} ;;
    filters: [in_cmp_current: "yes", conversion_type_matches_filter: "yes"]
  }

  measure: cmp_revenue_sel_prior {
    hidden: yes
    type: sum
    sql: ${revenue} ;;
    filters: [in_cmp_prior: "yes", conversion_type_matches_filter: "yes"]
  }

  # The cost leg is cmp_cost_*, never a filtered copy of it.
  measure: cmp_cpa_sel_current {
    hidden: yes
    type: number
    sql: ${cmp_cost_current} / NULLIF(${cmp_conversions_sel_current}, 0) ;;
  }

  measure: cmp_cpa_sel_prior {
    hidden: yes
    type: number
    sql: ${cmp_cost_prior} / NULLIF(${cmp_conversions_sel_prior}, 0) ;;
  }

  measure: cmp_roas_sel_current {
    hidden: yes
    type: number
    sql: ${cmp_revenue_sel_current} / NULLIF(${cmp_cost_current}, 0) ;;
  }

  measure: cmp_roas_sel_prior {
    hidden: yes
    type: number
    sql: ${cmp_revenue_sel_prior} / NULLIF(${cmp_cost_prior}, 0) ;;
  }

  measure: cmp_convrate_sel_current {
    hidden: yes
    type: number
    sql: ${cmp_conversions_sel_current} / NULLIF(${cmp_clicks_current}, 0) ;;
  }

  measure: cmp_convrate_sel_prior {
    hidden: yes
    type: number
    sql: ${cmp_conversions_sel_prior} / NULLIF(${cmp_clicks_prior}, 0) ;;
  }

  measure: win_sel_conversions {
    group_label: "Search V2 · Selected Conversion"
    label: "Conversions"
    description: "Conversions of the selected conversion type over the current comparison window. With no Conversion Type selected it mixes conversion definitions across publishers – filter Conversion Type or Publisher for cross-channel comparisons."
    type: number
    sql: ${cmp_conversions_sel_current} ;;
    html: {% if value >= 1000000000 or value <= -1000000000 %}{{ value | divided_by: 1000000000.0 | round: 2 }}B{% elsif value >= 1000000 or value <= -1000000 %}{{ value | divided_by: 1000000.0 | round: 2 }}M{% elsif value >= 10000 or value <= -10000 %}{{ value | divided_by: 1000.0 | round: 0 }}K{% elsif value >= 1000 or value <= -1000 %}{{ value | divided_by: 1000.0 | round: 1 }}K{% else %}{{ value | round: 0 }}{% endif %} ;;
  }

  measure: win_sel_conversions_prior {
    group_label: "Search V2 · Selected Conversion"
    label: "Conversions, Comparison"
    description: "Conversions of the selected conversion type over the comparison window. With no Conversion Type selected it mixes conversion definitions across publishers – filter Conversion Type or Publisher for cross-channel comparisons."
    type: number
    sql: ${cmp_conversions_sel_prior} ;;
    html: {% if value >= 1000000000 or value <= -1000000000 %}{{ value | divided_by: 1000000000.0 | round: 2 }}B{% elsif value >= 1000000 or value <= -1000000 %}{{ value | divided_by: 1000000.0 | round: 2 }}M{% elsif value >= 10000 or value <= -10000 %}{{ value | divided_by: 1000.0 | round: 0 }}K{% elsif value >= 1000 or value <= -1000 %}{{ value | divided_by: 1000.0 | round: 1 }}K{% else %}{{ value | round: 0 }}{% endif %} ;;
  }

  measure: win_sel_conversions_delta_pct {
    group_label: "Search V2 · Selected Conversion"
    label: "Conversions, Vs Comparison"
    description: "Percent change in conversions of the selected conversion type against the comparison window. With no Conversion Type selected it mixes conversion definitions across publishers – filter Conversion Type or Publisher for cross-channel comparisons."
    type: number
    sql: (${cmp_conversions_sel_current} - ${cmp_conversions_sel_prior}) / NULLIF(${cmp_conversions_sel_prior}, 0) ;;
    html:
      {% if value == null %}
        &nbsp;
      {% else %}
        {% if value > 0 %}&#9650;{% elsif value < 0 %}&#9660;{% else %}&#9644;{% endif %} {{ value | times: 100 | round: 1 }}%
      {% endif %} ;;
  }

  measure: win_sel_revenue {
    group_label: "Search V2 · Selected Conversion"
    label: "Revenue"
    description: "Revenue of the selected conversion type over the current comparison window."
    type: number
    sql: ${cmp_revenue_sel_current} ;;
    html: {% if value >= 1000000000 or value <= -1000000000 %}&#36;{{ value | divided_by: 1000000000.0 | round: 2 }}B{% elsif value >= 1000000 or value <= -1000000 %}&#36;{{ value | divided_by: 1000000.0 | round: 1 }}M{% elsif value >= 1000 or value <= -1000 %}&#36;{{ value | divided_by: 1000.0 | round: 0 }}K{% else %}&#36;{{ value | round: 0 }}{% endif %} ;;
  }

  measure: win_sel_revenue_prior {
    group_label: "Search V2 · Selected Conversion"
    label: "Revenue, Comparison"
    description: "Revenue of the selected conversion type over the comparison window."
    type: number
    sql: ${cmp_revenue_sel_prior} ;;
    html: {% if value >= 1000000000 or value <= -1000000000 %}&#36;{{ value | divided_by: 1000000000.0 | round: 2 }}B{% elsif value >= 1000000 or value <= -1000000 %}&#36;{{ value | divided_by: 1000000.0 | round: 1 }}M{% elsif value >= 1000 or value <= -1000 %}&#36;{{ value | divided_by: 1000.0 | round: 0 }}K{% else %}&#36;{{ value | round: 0 }}{% endif %} ;;
  }

  measure: win_sel_revenue_delta_pct {
    group_label: "Search V2 · Selected Conversion"
    label: "Revenue, Vs Comparison"
    description: "Percent change in revenue of the selected conversion type against the comparison window."
    type: number
    sql: (${cmp_revenue_sel_current} - ${cmp_revenue_sel_prior}) / NULLIF(${cmp_revenue_sel_prior}, 0) ;;
    html:
      {% if value == null %}
        &nbsp;
      {% else %}
        {% if value > 0 %}&#9650;{% elsif value < 0 %}&#9660;{% else %}&#9644;{% endif %} {{ value | times: 100 | round: 1 }}%
      {% endif %} ;;
  }

  measure: win_sel_cpa {
    group_label: "Search V2 · Selected Conversion"
    label: "CPA"
    description: "Cost over conversions of the selected conversion type, current comparison window. Cost is never filtered by conversion type."
    type: number
    sql: ${cmp_cpa_sel_current} ;;
    value_format: "$#,##0.00"
  }

  measure: win_sel_cpa_prior {
    group_label: "Search V2 · Selected Conversion"
    label: "CPA, Comparison"
    description: "Cost over conversions of the selected conversion type, comparison window."
    type: number
    sql: ${cmp_cpa_sel_prior} ;;
    value_format: "$#,##0.00"
  }

  measure: win_sel_cpa_delta_pct {
    group_label: "Search V2 · Selected Conversion"
    label: "CPA, Vs Comparison"
    description: "Percent change in CPA of the selected conversion type against the comparison window."
    type: number
    sql: (${cmp_cpa_sel_current} - ${cmp_cpa_sel_prior}) / NULLIF(${cmp_cpa_sel_prior}, 0) ;;
    html:
      {% if value == null %}
        &nbsp;
      {% else %}
        {% if value > 0 %}&#9650;{% elsif value < 0 %}&#9660;{% else %}&#9644;{% endif %} {{ value | times: 100 | round: 1 }}%
      {% endif %} ;;
  }

  measure: win_sel_roas {
    group_label: "Search V2 · Selected Conversion"
    label: "ROAS"
    description: "Revenue of the selected conversion type over cost, current comparison window. Cost is never filtered by conversion type."
    type: number
    sql: ${cmp_roas_sel_current} ;;
    value_format: "$0.00"
  }

  measure: win_sel_roas_prior {
    group_label: "Search V2 · Selected Conversion"
    label: "ROAS, Comparison"
    description: "Revenue of the selected conversion type over cost, comparison window."
    type: number
    sql: ${cmp_roas_sel_prior} ;;
    value_format: "$0.00"
  }

  measure: win_sel_roas_delta_pct {
    group_label: "Search V2 · Selected Conversion"
    label: "ROAS, Vs Comparison"
    description: "Percent change in ROAS of the selected conversion type against the comparison window."
    type: number
    sql: (${cmp_roas_sel_current} - ${cmp_roas_sel_prior}) / NULLIF(${cmp_roas_sel_prior}, 0) ;;
    html:
      {% if value == null %}
        &nbsp;
      {% else %}
        {% if value > 0 %}&#9650;{% elsif value < 0 %}&#9660;{% else %}&#9644;{% endif %} {{ value | times: 100 | round: 1 }}%
      {% endif %} ;;
  }

  measure: win_sel_convrate {
    group_label: "Search V2 · Selected Conversion"
    label: "Conv. Rate"
    description: "Conversions of the selected conversion type over clicks, current comparison window. Clicks are never filtered by conversion type."
    type: number
    sql: ${cmp_convrate_sel_current} ;;
    value_format_name: percent_2
  }

  measure: win_sel_convrate_prior {
    group_label: "Search V2 · Selected Conversion"
    label: "Conv. Rate, Comparison"
    description: "Conversions of the selected conversion type over clicks, comparison window."
    type: number
    sql: ${cmp_convrate_sel_prior} ;;
    value_format_name: percent_2
  }

  measure: win_sel_convrate_delta_pct {
    group_label: "Search V2 · Selected Conversion"
    label: "Conv. Rate, Vs Comparison"
    description: "Percent change in conv. rate of the selected conversion type against the comparison window."
    type: number
    sql: (${cmp_convrate_sel_current} - ${cmp_convrate_sel_prior}) / NULLIF(${cmp_convrate_sel_prior}, 0) ;;
    html:
      {% if value == null %}
        &nbsp;
      {% else %}
        {% if value > 0 %}&#9650;{% elsif value < 0 %}&#9660;{% else %}&#9644;{% endif %} {{ value | times: 100 | round: 1 }}%
      {% endif %} ;;
  }

  # ---------------------------------------------------------------------------
  # Performance snapshot cards, answering Selected Conversion.
  #
  # Parallel copies of kpi_2..kpi_6. They read the same kpi_N_selector parameters
  # as the originals -- nothing there is edited -- and differ only in the twelve
  # slots that resolve to a conversion-derived measure, which point at the _sel
  # building blocks instead. kpi_1 has no such slot (Spend, Clicks, Impressions)
  # and therefore has no copy.
  # ---------------------------------------------------------------------------


  measure: cmp_aov_sel_current {
    hidden: yes
    type: number
    sql: ${cmp_revenue_sel_current} / NULLIF(${cmp_conversions_sel_current}, 0) ;;
  }

  measure: cmp_aov_sel_prior {
    hidden: yes
    type: number
    sql: ${cmp_revenue_sel_prior} / NULLIF(${cmp_conversions_sel_prior}, 0) ;;
  }

  measure: kpi_2_sel {
    group_label: "Search V2 · Selected Conversion"
    label_from_parameter: kpi_2_selector
    description: "Performance snapshot card 2, over the current window. Isolates the conversion type chosen in Selected Conversion; cost, clicks and impressions stay unfiltered."
    type: number
    sql:
      {% if kpi_2_selector._parameter_value == "'core'" %} ${cmp_clicks_current}
      {% elsif kpi_2_selector._parameter_value == "'traffic'" %} ${cmp_impressions_current}
      {% elsif kpi_2_selector._parameter_value == "'conversion'" %} ${cmp_conversions_sel_current}
      {% elsif kpi_2_selector._parameter_value == "'value'" %} ${cmp_revenue_sel_current}
      {% else %} ${cmp_coverage_rank_current}
      {% endif %} ;;
    html:
      {% if value == null %}&#8709;
      {% elsif kpi_2_selector._parameter_value == "'value'" %}
        {% if value >= 1000000000 or value <= -1000000000 %}&#36;{{ value | divided_by: 1000000000.0 | round: 2 }}B{% elsif value >= 1000000 or value <= -1000000 %}&#36;{{ value | divided_by: 1000000.0 | round: 1 }}M{% elsif value >= 1000 or value <= -1000 %}&#36;{{ value | divided_by: 1000.0 | round: 0 }}K{% else %}&#36;{{ value | round: 0 }}{% endif %}
      {% elsif kpi_2_selector._parameter_value == "'core'"
         or kpi_2_selector._parameter_value == "'traffic'"
         or kpi_2_selector._parameter_value == "'conversion'" %}
        {% if value >= 1000000000 or value <= -1000000000 %}{{ value | divided_by: 1000000000.0 | round: 2 }}B{% elsif value >= 1000000 or value <= -1000000 %}{{ value | divided_by: 1000000.0 | round: 2 }}M{% elsif value >= 10000 or value <= -10000 %}{{ value | divided_by: 1000.0 | round: 0 }}K{% elsif value >= 1000 or value <= -1000 %}{{ value | divided_by: 1000.0 | round: 1 }}K{% else %}{{ value | round: 0 }}{% endif %}
      {% elsif kpi_2_selector._parameter_value == "'coverage'" %}
        {{ value | times: 100 | round: 1 }}%
      {% else %}
        {{ rendered_value }}
      {% endif %} ;;
  }

  measure: kpi_2_sel_prior {
    group_label: "Search V2 · Selected Conversion"
    label: "Comparison"
    description: "Performance snapshot card 2, over the comparison window. Isolates the conversion type chosen in Selected Conversion; cost, clicks and impressions stay unfiltered."
    type: number
    sql:
      {% if kpi_2_selector._parameter_value == "'core'" %} ${cmp_clicks_prior}
      {% elsif kpi_2_selector._parameter_value == "'traffic'" %} ${cmp_impressions_prior}
      {% elsif kpi_2_selector._parameter_value == "'conversion'" %} ${cmp_conversions_sel_prior}
      {% elsif kpi_2_selector._parameter_value == "'value'" %} ${cmp_revenue_sel_prior}
      {% else %} ${cmp_coverage_rank_prior}
      {% endif %} ;;
    html:
      {% if value == null %}&#8709;
      {% elsif kpi_2_selector._parameter_value == "'value'" %}
        {% if value >= 1000000000 or value <= -1000000000 %}&#36;{{ value | divided_by: 1000000000.0 | round: 2 }}B{% elsif value >= 1000000 or value <= -1000000 %}&#36;{{ value | divided_by: 1000000.0 | round: 1 }}M{% elsif value >= 1000 or value <= -1000 %}&#36;{{ value | divided_by: 1000.0 | round: 0 }}K{% else %}&#36;{{ value | round: 0 }}{% endif %}
      {% elsif kpi_2_selector._parameter_value == "'core'"
         or kpi_2_selector._parameter_value == "'traffic'"
         or kpi_2_selector._parameter_value == "'conversion'" %}
        {% if value >= 1000000000 or value <= -1000000000 %}{{ value | divided_by: 1000000000.0 | round: 2 }}B{% elsif value >= 1000000 or value <= -1000000 %}{{ value | divided_by: 1000000.0 | round: 2 }}M{% elsif value >= 10000 or value <= -10000 %}{{ value | divided_by: 1000.0 | round: 0 }}K{% elsif value >= 1000 or value <= -1000 %}{{ value | divided_by: 1000.0 | round: 1 }}K{% else %}{{ value | round: 0 }}{% endif %}
      {% elsif kpi_2_selector._parameter_value == "'coverage'" %}
        {{ value | times: 100 | round: 1 }}%
      {% else %}
        {{ rendered_value }}
      {% endif %} ;;
  }

  measure: kpi_2_sel_delta_pct {
    group_label: "Search V2 · Selected Conversion"
    label: "Vs Comparison"
    description: "Performance snapshot card 2, percent change against the comparison window. Isolates the conversion type chosen in Selected Conversion; cost, clicks and impressions stay unfiltered."
    type: number
    sql:
      {% if kpi_2_selector._parameter_value == "'core'" %} (${cmp_clicks_current} - ${cmp_clicks_prior}) / NULLIF(${cmp_clicks_prior}, 0)
      {% elsif kpi_2_selector._parameter_value == "'traffic'" %} (${cmp_impressions_current} - ${cmp_impressions_prior}) / NULLIF(${cmp_impressions_prior}, 0)
      {% elsif kpi_2_selector._parameter_value == "'conversion'" %} (${cmp_conversions_sel_current} - ${cmp_conversions_sel_prior}) / NULLIF(${cmp_conversions_sel_prior}, 0)
      {% elsif kpi_2_selector._parameter_value == "'value'" %} (${cmp_revenue_sel_current} - ${cmp_revenue_sel_prior}) / NULLIF(${cmp_revenue_sel_prior}, 0)
      {% else %} (${cmp_coverage_rank_current} - ${cmp_coverage_rank_prior}) / NULLIF(${cmp_coverage_rank_prior}, 0)
      {% endif %} ;;
    html:
      {% if comparison_mode._parameter_value == "'none'" %}
        no comparison
      {% elsif value == null %}
        &nbsp;
      {% else %}
        {% if value > 0 %}&#9650;{% elsif value < 0 %}&#9660;{% else %}&#9644;{% endif %} {{ value | times: 100 | round: 1 }}%
      {% endif %} ;;
  }

  measure: kpi_3_sel {
    group_label: "Search V2 · Selected Conversion"
    label_from_parameter: kpi_3_selector
    description: "Performance snapshot card 3, over the current window. Isolates the conversion type chosen in Selected Conversion; cost, clicks and impressions stay unfiltered."
    type: number
    sql:
      {% if kpi_3_selector._parameter_value == "'core'" %} ${cmp_conversions_sel_current}
      {% elsif kpi_3_selector._parameter_value == "'traffic'" %} ${cmp_clicks_current}
      {% elsif kpi_3_selector._parameter_value == "'conversion'" %} ${cmp_convrate_sel_current}
      {% elsif kpi_3_selector._parameter_value == "'value'" %} ${cmp_roas_sel_current}
      {% else %} ${cmp_coverage_budget_current}
      {% endif %} ;;
    html:
      {% if value == null %}&#8709;
      {% elsif kpi_3_selector._parameter_value == "'core'"
         or kpi_3_selector._parameter_value == "'traffic'" %}
        {% if value >= 1000000000 or value <= -1000000000 %}{{ value | divided_by: 1000000000.0 | round: 2 }}B{% elsif value >= 1000000 or value <= -1000000 %}{{ value | divided_by: 1000000.0 | round: 2 }}M{% elsif value >= 10000 or value <= -10000 %}{{ value | divided_by: 1000.0 | round: 0 }}K{% elsif value >= 1000 or value <= -1000 %}{{ value | divided_by: 1000.0 | round: 1 }}K{% else %}{{ value | round: 0 }}{% endif %}
      {% elsif kpi_3_selector._parameter_value == "'coverage'" %}
        {{ value | times: 100 | round: 1 }}%
      {% elsif kpi_3_selector._parameter_value == "'conversion'" %}
        {{ value | times: 100 | round: 2 }}%
      {% elsif kpi_3_selector._parameter_value == "'value'" %}
        &#36;{{ value | round: 2 }}
      {% else %}
        {{ rendered_value }}
      {% endif %} ;;
  }

  measure: kpi_3_sel_prior {
    group_label: "Search V2 · Selected Conversion"
    label: "Comparison"
    description: "Performance snapshot card 3, over the comparison window. Isolates the conversion type chosen in Selected Conversion; cost, clicks and impressions stay unfiltered."
    type: number
    sql:
      {% if kpi_3_selector._parameter_value == "'core'" %} ${cmp_conversions_sel_prior}
      {% elsif kpi_3_selector._parameter_value == "'traffic'" %} ${cmp_clicks_prior}
      {% elsif kpi_3_selector._parameter_value == "'conversion'" %} ${cmp_convrate_sel_prior}
      {% elsif kpi_3_selector._parameter_value == "'value'" %} ${cmp_roas_sel_prior}
      {% else %} ${cmp_coverage_budget_prior}
      {% endif %} ;;
    html:
      {% if value == null %}&#8709;
      {% elsif kpi_3_selector._parameter_value == "'core'"
         or kpi_3_selector._parameter_value == "'traffic'" %}
        {% if value >= 1000000000 or value <= -1000000000 %}{{ value | divided_by: 1000000000.0 | round: 2 }}B{% elsif value >= 1000000 or value <= -1000000 %}{{ value | divided_by: 1000000.0 | round: 2 }}M{% elsif value >= 10000 or value <= -10000 %}{{ value | divided_by: 1000.0 | round: 0 }}K{% elsif value >= 1000 or value <= -1000 %}{{ value | divided_by: 1000.0 | round: 1 }}K{% else %}{{ value | round: 0 }}{% endif %}
      {% elsif kpi_3_selector._parameter_value == "'coverage'" %}
        {{ value | times: 100 | round: 1 }}%
      {% elsif kpi_3_selector._parameter_value == "'conversion'" %}
        {{ value | times: 100 | round: 2 }}%
      {% elsif kpi_3_selector._parameter_value == "'value'" %}
        &#36;{{ value | round: 2 }}
      {% else %}
        {{ rendered_value }}
      {% endif %} ;;
  }

  measure: kpi_3_sel_delta_pct {
    group_label: "Search V2 · Selected Conversion"
    label: "Vs Comparison"
    description: "Performance snapshot card 3, percent change against the comparison window. Isolates the conversion type chosen in Selected Conversion; cost, clicks and impressions stay unfiltered."
    type: number
    sql:
      {% if kpi_3_selector._parameter_value == "'core'" %} (${cmp_conversions_sel_current} - ${cmp_conversions_sel_prior}) / NULLIF(${cmp_conversions_sel_prior}, 0)
      {% elsif kpi_3_selector._parameter_value == "'traffic'" %} (${cmp_clicks_current} - ${cmp_clicks_prior}) / NULLIF(${cmp_clicks_prior}, 0)
      {% elsif kpi_3_selector._parameter_value == "'conversion'" %} (${cmp_convrate_sel_current} - ${cmp_convrate_sel_prior}) / NULLIF(${cmp_convrate_sel_prior}, 0)
      {% elsif kpi_3_selector._parameter_value == "'value'" %} (${cmp_roas_sel_current} - ${cmp_roas_sel_prior}) / NULLIF(${cmp_roas_sel_prior}, 0)
      {% else %} (${cmp_coverage_budget_current} - ${cmp_coverage_budget_prior}) / NULLIF(${cmp_coverage_budget_prior}, 0)
      {% endif %} ;;
    html:
      {% if comparison_mode._parameter_value == "'none'" %}
        no comparison
      {% elsif value == null %}
        &nbsp;
      {% else %}
        {% if value > 0 %}&#9650;{% elsif value < 0 %}&#9660;{% else %}&#9644;{% endif %} {{ value | times: 100 | round: 1 }}%
      {% endif %} ;;
  }

  measure: kpi_4_sel {
    group_label: "Search V2 · Selected Conversion"
    label_from_parameter: kpi_4_selector
    description: "Performance snapshot card 4, over the current window. Isolates the conversion type chosen in Selected Conversion; cost, clicks and impressions stay unfiltered."
    type: number
    sql:
      {% if kpi_4_selector._parameter_value == "'core'" %} ${cmp_cpa_sel_current}
      {% elsif kpi_4_selector._parameter_value == "'traffic'" %} ${cmp_ctr_current}
      {% elsif kpi_4_selector._parameter_value == "'conversion'" %} ${cmp_cpa_sel_current}
      {% elsif kpi_4_selector._parameter_value == "'value'" %} ${cmp_conversions_sel_current}
      {% else %} ${cmp_click_share_current}
      {% endif %} ;;
    html:
      {% if value == null %}&#8709;
      {% elsif kpi_4_selector._parameter_value == "'core'"
         or kpi_4_selector._parameter_value == "'conversion'" %}
        &#36;{{ value | round: 2 }}
      {% elsif kpi_4_selector._parameter_value == "'value'" %}
        {% if value >= 1000000000 or value <= -1000000000 %}{{ value | divided_by: 1000000000.0 | round: 2 }}B{% elsif value >= 1000000 or value <= -1000000 %}{{ value | divided_by: 1000000.0 | round: 2 }}M{% elsif value >= 10000 or value <= -10000 %}{{ value | divided_by: 1000.0 | round: 0 }}K{% elsif value >= 1000 or value <= -1000 %}{{ value | divided_by: 1000.0 | round: 1 }}K{% else %}{{ value | round: 0 }}{% endif %}
      {% elsif kpi_4_selector._parameter_value == "'coverage'" %}
        {{ value | times: 100 | round: 1 }}%
      {% elsif kpi_4_selector._parameter_value == "'traffic'" %}
        {{ value | times: 100 | round: 2 }}%
      {% else %}
        {{ rendered_value }}
      {% endif %} ;;
  }

  measure: kpi_4_sel_prior {
    group_label: "Search V2 · Selected Conversion"
    label: "Comparison"
    description: "Performance snapshot card 4, over the comparison window. Isolates the conversion type chosen in Selected Conversion; cost, clicks and impressions stay unfiltered."
    type: number
    sql:
      {% if kpi_4_selector._parameter_value == "'core'" %} ${cmp_cpa_sel_prior}
      {% elsif kpi_4_selector._parameter_value == "'traffic'" %} ${cmp_ctr_prior}
      {% elsif kpi_4_selector._parameter_value == "'conversion'" %} ${cmp_cpa_sel_prior}
      {% elsif kpi_4_selector._parameter_value == "'value'" %} ${cmp_conversions_sel_prior}
      {% else %} ${cmp_click_share_prior}
      {% endif %} ;;
    html:
      {% if value == null %}&#8709;
      {% elsif kpi_4_selector._parameter_value == "'core'"
         or kpi_4_selector._parameter_value == "'conversion'" %}
        &#36;{{ value | round: 2 }}
      {% elsif kpi_4_selector._parameter_value == "'value'" %}
        {% if value >= 1000000000 or value <= -1000000000 %}{{ value | divided_by: 1000000000.0 | round: 2 }}B{% elsif value >= 1000000 or value <= -1000000 %}{{ value | divided_by: 1000000.0 | round: 2 }}M{% elsif value >= 10000 or value <= -10000 %}{{ value | divided_by: 1000.0 | round: 0 }}K{% elsif value >= 1000 or value <= -1000 %}{{ value | divided_by: 1000.0 | round: 1 }}K{% else %}{{ value | round: 0 }}{% endif %}
      {% elsif kpi_4_selector._parameter_value == "'coverage'" %}
        {{ value | times: 100 | round: 1 }}%
      {% elsif kpi_4_selector._parameter_value == "'traffic'" %}
        {{ value | times: 100 | round: 2 }}%
      {% else %}
        {{ rendered_value }}
      {% endif %} ;;
  }

  measure: kpi_4_sel_delta_pct {
    group_label: "Search V2 · Selected Conversion"
    label: "Vs Comparison"
    description: "Performance snapshot card 4, percent change against the comparison window. Isolates the conversion type chosen in Selected Conversion; cost, clicks and impressions stay unfiltered."
    type: number
    sql:
      {% if kpi_4_selector._parameter_value == "'core'" %} (${cmp_cpa_sel_current} - ${cmp_cpa_sel_prior}) / NULLIF(${cmp_cpa_sel_prior}, 0)
      {% elsif kpi_4_selector._parameter_value == "'traffic'" %} (${cmp_ctr_current} - ${cmp_ctr_prior}) / NULLIF(${cmp_ctr_prior}, 0)
      {% elsif kpi_4_selector._parameter_value == "'conversion'" %} (${cmp_cpa_sel_current} - ${cmp_cpa_sel_prior}) / NULLIF(${cmp_cpa_sel_prior}, 0)
      {% elsif kpi_4_selector._parameter_value == "'value'" %} (${cmp_conversions_sel_current} - ${cmp_conversions_sel_prior}) / NULLIF(${cmp_conversions_sel_prior}, 0)
      {% else %} (${cmp_click_share_current} - ${cmp_click_share_prior}) / NULLIF(${cmp_click_share_prior}, 0)
      {% endif %} ;;
    html:
      {% if comparison_mode._parameter_value == "'none'" %}
        no comparison
      {% elsif value == null %}
        &nbsp;
      {% else %}
        {% if value > 0 %}&#9650;{% elsif value < 0 %}&#9660;{% else %}&#9644;{% endif %} {{ value | times: 100 | round: 1 }}%
      {% endif %} ;;
  }

  measure: kpi_5_sel {
    group_label: "Search V2 · Selected Conversion"
    label_from_parameter: kpi_5_selector
    description: "Performance snapshot card 5, over the current window. Isolates the conversion type chosen in Selected Conversion; cost, clicks and impressions stay unfiltered."
    type: number
    sql:
      {% if kpi_5_selector._parameter_value == "'core'" %} ${cmp_roas_sel_current}
      {% elsif kpi_5_selector._parameter_value == "'traffic'" %} ${cmp_cpc_current}
      {% elsif kpi_5_selector._parameter_value == "'conversion'" %} ${cmp_view_through_conversions_current}
      {% elsif kpi_5_selector._parameter_value == "'value'" %} ${cmp_aov_sel_current}
      {% else %} ${cmp_impressions_current}
      {% endif %} ;;
    html:
      {% if value == null %}&#8709;
      {% elsif kpi_5_selector._parameter_value == "'conversion'" %}
        {% if value >= 1000000000 or value <= -1000000000 %}{{ value | divided_by: 1000000000.0 | round: 2 }}B{% elsif value >= 1000000 or value <= -1000000 %}{{ value | divided_by: 1000000.0 | round: 2 }}M{% elsif value >= 10000 or value <= -10000 %}{{ value | divided_by: 1000.0 | round: 0 }}K{% elsif value >= 1000 or value <= -1000 %}{{ value | divided_by: 1000.0 | round: 1 }}K{% else %}{{ value | round: 0 }}{% endif %}
      {% elsif kpi_5_selector._parameter_value == "'traffic'"
         or kpi_5_selector._parameter_value == "'value'" %}
        &#36;{{ value | round: 2 }}
      {% elsif kpi_5_selector._parameter_value == "'coverage'" %}
        {% if value >= 1000000000 or value <= -1000000000 %}{{ value | divided_by: 1000000000.0 | round: 2 }}B{% elsif value >= 1000000 or value <= -1000000 %}{{ value | divided_by: 1000000.0 | round: 2 }}M{% elsif value >= 10000 or value <= -10000 %}{{ value | divided_by: 1000.0 | round: 0 }}K{% elsif value >= 1000 or value <= -1000 %}{{ value | divided_by: 1000.0 | round: 1 }}K{% else %}{{ value | round: 0 }}{% endif %}
      {% elsif kpi_5_selector._parameter_value == "'core'" %}
        &#36;{{ value | round: 2 }}
      {% else %}
        {{ rendered_value }}
      {% endif %} ;;
  }

  measure: kpi_5_sel_prior {
    group_label: "Search V2 · Selected Conversion"
    label: "Comparison"
    description: "Performance snapshot card 5, over the comparison window. Isolates the conversion type chosen in Selected Conversion; cost, clicks and impressions stay unfiltered."
    type: number
    sql:
      {% if kpi_5_selector._parameter_value == "'core'" %} ${cmp_roas_sel_prior}
      {% elsif kpi_5_selector._parameter_value == "'traffic'" %} ${cmp_cpc_prior}
      {% elsif kpi_5_selector._parameter_value == "'conversion'" %} ${cmp_view_through_conversions_prior}
      {% elsif kpi_5_selector._parameter_value == "'value'" %} ${cmp_aov_sel_prior}
      {% else %} ${cmp_impressions_prior}
      {% endif %} ;;
    html:
      {% if value == null %}&#8709;
      {% elsif kpi_5_selector._parameter_value == "'conversion'" %}
        {% if value >= 1000000000 or value <= -1000000000 %}{{ value | divided_by: 1000000000.0 | round: 2 }}B{% elsif value >= 1000000 or value <= -1000000 %}{{ value | divided_by: 1000000.0 | round: 2 }}M{% elsif value >= 10000 or value <= -10000 %}{{ value | divided_by: 1000.0 | round: 0 }}K{% elsif value >= 1000 or value <= -1000 %}{{ value | divided_by: 1000.0 | round: 1 }}K{% else %}{{ value | round: 0 }}{% endif %}
      {% elsif kpi_5_selector._parameter_value == "'traffic'"
         or kpi_5_selector._parameter_value == "'value'" %}
        &#36;{{ value | round: 2 }}
      {% elsif kpi_5_selector._parameter_value == "'coverage'" %}
        {% if value >= 1000000000 or value <= -1000000000 %}{{ value | divided_by: 1000000000.0 | round: 2 }}B{% elsif value >= 1000000 or value <= -1000000 %}{{ value | divided_by: 1000000.0 | round: 2 }}M{% elsif value >= 10000 or value <= -10000 %}{{ value | divided_by: 1000.0 | round: 0 }}K{% elsif value >= 1000 or value <= -1000 %}{{ value | divided_by: 1000.0 | round: 1 }}K{% else %}{{ value | round: 0 }}{% endif %}
      {% elsif kpi_5_selector._parameter_value == "'core'" %}
        &#36;{{ value | round: 2 }}
      {% else %}
        {{ rendered_value }}
      {% endif %} ;;
  }

  measure: kpi_5_sel_delta_pct {
    group_label: "Search V2 · Selected Conversion"
    label: "Vs Comparison"
    description: "Performance snapshot card 5, percent change against the comparison window. Isolates the conversion type chosen in Selected Conversion; cost, clicks and impressions stay unfiltered."
    type: number
    sql:
      {% if kpi_5_selector._parameter_value == "'core'" %} (${cmp_roas_sel_current} - ${cmp_roas_sel_prior}) / NULLIF(${cmp_roas_sel_prior}, 0)
      {% elsif kpi_5_selector._parameter_value == "'traffic'" %} (${cmp_cpc_current} - ${cmp_cpc_prior}) / NULLIF(${cmp_cpc_prior}, 0)
      {% elsif kpi_5_selector._parameter_value == "'conversion'" %} (${cmp_view_through_conversions_current} - ${cmp_view_through_conversions_prior}) / NULLIF(${cmp_view_through_conversions_prior}, 0)
      {% elsif kpi_5_selector._parameter_value == "'value'" %} (${cmp_aov_sel_current} - ${cmp_aov_sel_prior}) / NULLIF(${cmp_aov_sel_prior}, 0)
      {% else %} (${cmp_impressions_current} - ${cmp_impressions_prior}) / NULLIF(${cmp_impressions_prior}, 0)
      {% endif %} ;;
    html:
      {% if comparison_mode._parameter_value == "'none'" %}
        no comparison
      {% elsif value == null %}
        &nbsp;
      {% else %}
        {% if value > 0 %}&#9650;{% elsif value < 0 %}&#9660;{% else %}&#9644;{% endif %} {{ value | times: 100 | round: 1 }}%
      {% endif %} ;;
  }

  measure: kpi_6_sel {
    group_label: "Search V2 · Selected Conversion"
    label_from_parameter: kpi_6_selector
    description: "Performance snapshot card 6, over the current window. Isolates the conversion type chosen in Selected Conversion; cost, clicks and impressions stay unfiltered."
    type: number
    sql:
      {% if kpi_6_selector._parameter_value == "'core'" %} ${cmp_coverage_is_current}
      {% elsif kpi_6_selector._parameter_value == "'traffic'" %} ${cmp_cpm_current}
      {% elsif kpi_6_selector._parameter_value == "'conversion'" %} ${cmp_cost_current}
      {% elsif kpi_6_selector._parameter_value == "'value'" %} ${cmp_cpa_sel_current}
      {% else %} ${cmp_clicks_current}
      {% endif %} ;;
    html:
      {% if value == null %}&#8709;
      {% elsif kpi_6_selector._parameter_value == "'conversion'" %}
        {% if value >= 1000000000 or value <= -1000000000 %}&#36;{{ value | divided_by: 1000000000.0 | round: 2 }}B{% elsif value >= 1000000 or value <= -1000000 %}&#36;{{ value | divided_by: 1000000.0 | round: 1 }}M{% elsif value >= 1000 or value <= -1000 %}&#36;{{ value | divided_by: 1000.0 | round: 0 }}K{% else %}&#36;{{ value | round: 0 }}{% endif %}
      {% elsif kpi_6_selector._parameter_value == "'value'" %}
        &#36;{{ value | round: 2 }}
      {% elsif kpi_6_selector._parameter_value == "'core'" %}
        {{ value | times: 100 | round: 1 }}%
      {% elsif kpi_6_selector._parameter_value == "'coverage'" %}
        {% if value >= 1000000000 or value <= -1000000000 %}{{ value | divided_by: 1000000000.0 | round: 2 }}B{% elsif value >= 1000000 or value <= -1000000 %}{{ value | divided_by: 1000000.0 | round: 2 }}M{% elsif value >= 10000 or value <= -10000 %}{{ value | divided_by: 1000.0 | round: 0 }}K{% elsif value >= 1000 or value <= -1000 %}{{ value | divided_by: 1000.0 | round: 1 }}K{% else %}{{ value | round: 0 }}{% endif %}
      {% elsif kpi_6_selector._parameter_value == "'traffic'" %}
        &#36;{{ value | round: 2 }}
      {% else %}
        {{ rendered_value }}
      {% endif %} ;;
  }

  measure: kpi_6_sel_prior {
    group_label: "Search V2 · Selected Conversion"
    label: "Comparison"
    description: "Performance snapshot card 6, over the comparison window. Isolates the conversion type chosen in Selected Conversion; cost, clicks and impressions stay unfiltered."
    type: number
    sql:
      {% if kpi_6_selector._parameter_value == "'core'" %} ${cmp_coverage_is_prior}
      {% elsif kpi_6_selector._parameter_value == "'traffic'" %} ${cmp_cpm_prior}
      {% elsif kpi_6_selector._parameter_value == "'conversion'" %} ${cmp_cost_prior}
      {% elsif kpi_6_selector._parameter_value == "'value'" %} ${cmp_cpa_sel_prior}
      {% else %} ${cmp_clicks_prior}
      {% endif %} ;;
    html:
      {% if value == null %}&#8709;
      {% elsif kpi_6_selector._parameter_value == "'conversion'" %}
        {% if value >= 1000000000 or value <= -1000000000 %}&#36;{{ value | divided_by: 1000000000.0 | round: 2 }}B{% elsif value >= 1000000 or value <= -1000000 %}&#36;{{ value | divided_by: 1000000.0 | round: 1 }}M{% elsif value >= 1000 or value <= -1000 %}&#36;{{ value | divided_by: 1000.0 | round: 0 }}K{% else %}&#36;{{ value | round: 0 }}{% endif %}
      {% elsif kpi_6_selector._parameter_value == "'value'" %}
        &#36;{{ value | round: 2 }}
      {% elsif kpi_6_selector._parameter_value == "'core'" %}
        {{ value | times: 100 | round: 1 }}%
      {% elsif kpi_6_selector._parameter_value == "'coverage'" %}
        {% if value >= 1000000000 or value <= -1000000000 %}{{ value | divided_by: 1000000000.0 | round: 2 }}B{% elsif value >= 1000000 or value <= -1000000 %}{{ value | divided_by: 1000000.0 | round: 2 }}M{% elsif value >= 10000 or value <= -10000 %}{{ value | divided_by: 1000.0 | round: 0 }}K{% elsif value >= 1000 or value <= -1000 %}{{ value | divided_by: 1000.0 | round: 1 }}K{% else %}{{ value | round: 0 }}{% endif %}
      {% elsif kpi_6_selector._parameter_value == "'traffic'" %}
        &#36;{{ value | round: 2 }}
      {% else %}
        {{ rendered_value }}
      {% endif %} ;;
  }

  measure: kpi_6_sel_delta_pct {
    group_label: "Search V2 · Selected Conversion"
    label: "Vs Comparison"
    description: "Performance snapshot card 6, percent change against the comparison window. Isolates the conversion type chosen in Selected Conversion; cost, clicks and impressions stay unfiltered."
    type: number
    sql:
      {% if kpi_6_selector._parameter_value == "'core'" %} (${cmp_coverage_is_current} - ${cmp_coverage_is_prior}) / NULLIF(${cmp_coverage_is_prior}, 0)
      {% elsif kpi_6_selector._parameter_value == "'traffic'" %} (${cmp_cpm_current} - ${cmp_cpm_prior}) / NULLIF(${cmp_cpm_prior}, 0)
      {% elsif kpi_6_selector._parameter_value == "'conversion'" %} (${cmp_cost_current} - ${cmp_cost_prior}) / NULLIF(${cmp_cost_prior}, 0)
      {% elsif kpi_6_selector._parameter_value == "'value'" %} (${cmp_cpa_sel_current} - ${cmp_cpa_sel_prior}) / NULLIF(${cmp_cpa_sel_prior}, 0)
      {% else %} (${cmp_clicks_current} - ${cmp_clicks_prior}) / NULLIF(${cmp_clicks_prior}, 0)
      {% endif %} ;;
    html:
      {% if comparison_mode._parameter_value == "'none'" %}
        no comparison
      {% elsif value == null %}
        &nbsp;
      {% else %}
        {% if value > 0 %}&#9650;{% elsif value < 0 %}&#9660;{% else %}&#9644;{% endif %} {{ value | times: 100 | round: 1 }}%
      {% endif %} ;;
  }

  # ---------------------------------------------------------------------------
  # Selected Conversion, over a single period.
  #
  # The cmp_* family already has its _sel counterparts for the tiles that
  # compare two windows. These are the same idea for the tiles that trend one
  # period and therefore read the direct measures. The cost and click legs are
  # never filtered, so Spend, Impressions, Clicks, CTR and CPC do not move with
  # the filter and only the conversion-derived numbers do.
  # ---------------------------------------------------------------------------

  measure: total_conversions_sel {
    hidden: yes
    type: sum
    sql: ${total_conversions} ;;
    filters: [conversion_type_matches_filter: "yes"]
  }

  measure: total_revenue_sel {
    hidden: yes
    type: sum
    sql: ${revenue} ;;
    filters: [conversion_type_matches_filter: "yes"]
  }

  measure: cpa_sel {
    hidden: yes
    type: number
    sql: ${total_cost} / NULLIF(${total_conversions_sel}, 0) ;;
  }

  measure: roas_sel {
    hidden: yes
    type: number
    sql: ${total_revenue_sel} / NULLIF(${total_cost}, 0) ;;
  }

  measure: conversion_rate_sel {
    hidden: yes
    type: number
    sql: ${total_conversions_sel} / NULLIF(${total_clicks}, 0) ;;
  }

  measure: value_per_conversion_sel {
    hidden: yes
    type: number
    sql: ${total_revenue_sel} / NULLIF(${total_conversions_sel}, 0) ;;
  }

  # ---------------------------------------------------------------------------
  # What Converts, by Conversion Type.
  #
  # Its own selector, because the spec gives this tile a short list of its own:
  # Conversions, Revenue, Value per Conversion and Share of Conversions. It used
  # to share flex_basic_metric_selector with five other breakdowns, so it also
  # offered Spend, Impressions, Clicks, CTR and CPC -- all of which are blank
  # here, because cost and traffic sit on the "Static Metrics" rows this tile
  # excludes.
  #
  # Share of Conversions is each type's share of the conversions in the window,
  # so it is the one measure here that reads across the other rows. The tile does
  # not answer Selected Conversion by design, so these read the unfiltered cmp_*
  # family rather than the _sel one.
  # ---------------------------------------------------------------------------

  parameter: conversion_type_metric_selector {
    group_label: "Dashboard Controls"
    label: "Conversion Type Measure"
    description: "Which measure the conversion-type breakdown shows."
    type: string
    default_value: "conversions"
    allowed_value: { label: "Conversions"          value: "conversions" }
    allowed_value: { label: "Revenue"              value: "revenue" }
    allowed_value: { label: "Value / Conv."        value: "aov" }
    allowed_value: { label: "Share of Conversions" value: "shareofconv" }
  }

  measure: conversion_type_metric {
    group_label: "Search V2"
    label_from_parameter: conversion_type_metric_selector
    description: "The selected measure for one conversion type, over the current comparison window."
    type: number
    sql:
      {% if conversion_type_metric_selector._parameter_value == "'conversions'" %} ${cmp_conversions_current}
      {% elsif conversion_type_metric_selector._parameter_value == "'revenue'" %} ${cmp_revenue_current}
      {% elsif conversion_type_metric_selector._parameter_value == "'aov'" %} ${cmp_aov_current}
      {% else %} ${cmp_conversions_current} / NULLIF(SUM(${cmp_conversions_current}) OVER (), 0)
      {% endif %} ;;
    html:
      {% if value == null %}&#8709;
      {% elsif conversion_type_metric_selector._parameter_value == "'conversions'" %} {% if value >= 1000000 or value <= -1000000 %}{{ value | divided_by: 1000000.0 | round: 2 }}M{% elsif value >= 1000 or value <= -1000 %}{{ value | divided_by: 1000.0 | round: 1 }}K{% else %}{{ value | round: 0 }}{% endif %}
      {% elsif conversion_type_metric_selector._parameter_value == "'revenue'" or conversion_type_metric_selector._parameter_value == "'aov'" %} {% if value >= 1000000 or value <= -1000000 %}&#36;{{ value | divided_by: 1000000.0 | round: 1 }}M{% elsif value >= 1000 or value <= -1000 %}&#36;{{ value | divided_by: 1000.0 | round: 0 }}K{% else %}&#36;{{ value | round: 2 }}{% endif %}
      {% else %}{{ value | times: 100 | round: 1 }}%
      {% endif %} ;;
  }

  measure: conversion_type_metric_prior {
    group_label: "Search V2"
    label: "Comparison"
    description: "The same measure over the comparison window."
    type: number
    sql:
      {% if conversion_type_metric_selector._parameter_value == "'conversions'" %} ${cmp_conversions_prior}
      {% elsif conversion_type_metric_selector._parameter_value == "'revenue'" %} ${cmp_revenue_prior}
      {% elsif conversion_type_metric_selector._parameter_value == "'aov'" %} ${cmp_aov_prior}
      {% else %} ${cmp_conversions_prior} / NULLIF(SUM(${cmp_conversions_prior}) OVER (), 0)
      {% endif %} ;;
    html:
      {% if value == null %}&#8709;
      {% elsif conversion_type_metric_selector._parameter_value == "'conversions'" %} {% if value >= 1000000 or value <= -1000000 %}{{ value | divided_by: 1000000.0 | round: 2 }}M{% elsif value >= 1000 or value <= -1000 %}{{ value | divided_by: 1000.0 | round: 1 }}K{% else %}{{ value | round: 0 }}{% endif %}
      {% elsif conversion_type_metric_selector._parameter_value == "'revenue'" or conversion_type_metric_selector._parameter_value == "'aov'" %} {% if value >= 1000000 or value <= -1000000 %}&#36;{{ value | divided_by: 1000000.0 | round: 1 }}M{% elsif value >= 1000 or value <= -1000 %}&#36;{{ value | divided_by: 1000.0 | round: 0 }}K{% else %}&#36;{{ value | round: 2 }}{% endif %}
      {% else %}{{ value | times: 100 | round: 1 }}%
      {% endif %} ;;
  }

  measure: conversion_type_metric_delta_pct {
    group_label: "Search V2"
    label: "Vs Comparison"
    description: "Percent change against the comparison window."
    type: number
    sql: (${conversion_type_metric} - ${conversion_type_metric_prior}) / NULLIF(${conversion_type_metric_prior}, 0) ;;
    html:
      {% if value == null %}
        &nbsp;
      {% else %}
        {% if value > 0 %}&#9650;{% elsif value < 0 %}&#9660;{% else %}&#9644;{% endif %} {{ value | times: 100 | round: 1 }}%
      {% endif %} ;;
  }

  # ---------------------------------------------------------------------------
  # Longer-Run Trend, paired series.
  #
  # Split off plain_paired_metric_selector, which it shared with Efficiency
  # Metric. The spec gives the dual-axis Paired With selectors the full metric
  # list plus None, while Efficiency Metric keeps the efficiency metrics only,
  # so one list could no longer serve both.
  # ---------------------------------------------------------------------------

  parameter: longrun_paired_metric_selector {
    group_label: "Dashboard Controls"
    label: "Longer Run Paired With"
    description: "The line drawn on the right axis of the longer-run trend, or None to drop it."
    type: string
    default_value: "cpa"
    allowed_value: { label: "None"               value: "none" }
    allowed_value: { label: "Impressions"        value: "impressions" }
    allowed_value: { label: "Clicks"             value: "clicks" }
    allowed_value: { label: "Spend"              value: "spend" }
    allowed_value: { label: "CTR"                value: "ctr" }
    allowed_value: { label: "CPC"                value: "cpc" }
    allowed_value: { label: "CPM"                value: "cpm" }
    allowed_value: { label: "Conversions"        value: "conversions" }
    allowed_value: { label: "Conv. Rate"         value: "convrate" }
    allowed_value: { label: "CPA"                value: "cpa" }
    allowed_value: { label: "Revenue"            value: "revenue" }
    allowed_value: { label: "ROAS"               value: "roas" }
    allowed_value: { label: "Value / Conv."      value: "aov" }
    allowed_value: { label: "Search Impr. Share" value: "impressionshare" }
  }

  measure: longrun_paired_metric {
    group_label: "Search V2"
    label_from_parameter: longrun_paired_metric_selector
    description: "The paired series on the longer-run trend. Conversion-derived metrics answer Selected Conversion; spend, traffic and coverage do not."
    type: number
    sql:
      {% if longrun_paired_metric_selector._parameter_value == "'none'" %} NULL
      {% elsif longrun_paired_metric_selector._parameter_value == "'spend'" %} ${total_cost}
      {% elsif longrun_paired_metric_selector._parameter_value == "'impressions'" %} ${total_impressions}
      {% elsif longrun_paired_metric_selector._parameter_value == "'clicks'" %} ${total_clicks}
      {% elsif longrun_paired_metric_selector._parameter_value == "'conversions'" %} ${total_conversions_sel}
      {% elsif longrun_paired_metric_selector._parameter_value == "'revenue'" %} ${total_revenue_sel}
      {% elsif longrun_paired_metric_selector._parameter_value == "'ctr'" %} ${ctr}
      {% elsif longrun_paired_metric_selector._parameter_value == "'cpc'" %} ${cpc}
      {% elsif longrun_paired_metric_selector._parameter_value == "'cpm'" %} ${cpm}
      {% elsif longrun_paired_metric_selector._parameter_value == "'convrate'" %} ${conversion_rate_sel}
      {% elsif longrun_paired_metric_selector._parameter_value == "'cpa'" %} ${cpa_sel}
      {% elsif longrun_paired_metric_selector._parameter_value == "'roas'" %} ${roas_sel}
      {% elsif longrun_paired_metric_selector._parameter_value == "'aov'" %} ${value_per_conversion_sel}
      {% else %} ${coverage_impression_share}
      {% endif %} ;;
  }

}
