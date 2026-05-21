<?php
if (!defined('ABSPATH')) exit; // Safety gateway escape

// -------------------------------------------------------------------------
// * DATA UTILITY: DATA SLICER & CLEANER ENGINE
// -------------------------------------------------------------------------
// This background worker/modifier reads raw database entries, checks if they are empty, and packages them into a clean set of values

function eda_format_weekly_schedule($clinic_id) {
    if (!$clinic_id) return array();

    // Map tailored structure layout labels directly to hidden ACF database keys
    $day_mapping = array(
        'Monday'    => 'monday_hours',
        'Tuesday'   => 'tuesday_hours',
        'Wednesday' => 'wednesday_hours',
        'Thursday'  => 'thursday_hours',
        'Friday'    => 'friday_hours',
        'Saturday'  => 'saturday_hours',
        'Sunday'    => 'sunday_hours',
    );

    $formatted_schedule = array(); // Holds final clean values for each day of the week

    foreach ($day_mapping as $display_day => $acf_field_key) {
        // Just pull the raw text directly from the database field with no rules applied
        $raw_hours = get_field($acf_field_key, $clinic_id);
        
        // Pass whatever text exists straight through to our final array
        $formatted_schedule[$display_day] = $raw_hours;
    }

    return $formatted_schedule;
}

// =========================================================================
// * BACKEND HOOK: INTERCEPT THE WORDPRESS CORE REST API RESPONSE
// =========================================================================
// Injects data-cleaning routine directly into the background URL path
// `/wp-json/wp/v2/clinics` so that JavaScript can safely read the variables.
add_action('rest_api_init', function () {
    register_rest_field('clinics', 'acf', array(
        'get_callback' => function ($post_array) {
            $clinic_id = $post_array['id'];
            
            // 1. Extract the nested parent group array first
            $social_profiles = get_field('social_profiles', $clinic_id);
            
            // 2. Isolate individual URLs with explicit array fallbacks
            $facebook_value  = (!empty($social_profiles['facebook_link'])) ? $social_profiles['facebook_link'] : null;
            $instagram_value = (!empty($social_profiles['instagram_link'])) ? $social_profiles['instagram_link'] : null;
            return array(
                'phone_number'   => get_field('phone_number', $clinic_id) ?: '1-800-DEFAULT',
                'street_address' => get_field('street_address', $clinic_id) ?: 'Address Coming Soon',
                'facebook_url'   => $facebook_value,
                'instagram_url'  => $instagram_value,
                'weekly_hours'   => eda_format_weekly_schedule($clinic_id)
            );
        },
        'schema' => null,
    ));
});