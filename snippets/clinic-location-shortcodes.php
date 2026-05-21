<?php
if (!defined('ABSPATH')) exit; // Safety gateway escape

// =========================================================================
// * SHORTCODE: CENTRAL URL ROUTING TRACKER
// =========================================================================
// Looks at the current browser web link to guess which city the user is 
// trying to view, falling back to 'west-allis' if they just landed on the homepage.
function eda_get_active_clinic_id() {
    global $post;
    
    if (is_singular('clinics') && isset($post->ID)) {
        return $post->ID;
    }

    // If the URL contains a clinic slug, extract it and look up the corresponding post ID
    $current_url_path = $_SERVER['REQUEST_URI'];
    if (strpos($current_url_path, '/clinics/') !== false) {
        $segments = explode('/', trim($current_url_path, '/'));
        $clinics_index = array_search('clinics', $segments);
        if ($clinics_index !== false && isset($segments[$clinics_index + 1])) {
            $slug = sanitize_text_field($segments[$clinics_index + 1]);
            $default_query = get_page_by_path($slug, OBJECT, 'clinics');
            if ($default_query) return $default_query->ID;
        }
    }

    $default_location = get_page_by_path('general', OBJECT, 'clinics');
    return $default_location ? $default_location->ID : null;
}

// =========================================================================
// * SHORTCODES: STATIC PAGE LAYOUT REWRITERS
// =========================================================================
// These shortcodes print data directly into the webpage elements for the very
// first load (critical for helping Google SEO engines read our phone and links).

add_shortcode('eda_phone', function() {
    $clinic_id = eda_get_active_clinic_id();
    $phone = $clinic_id ? get_field('phone_number', $clinic_id) : '';
    return $phone ? esc_html($phone) : '1-800-DEFAULT';
});

add_shortcode('eda_address', function() {
    $clinic_id = eda_get_active_clinic_id();
    $address = $clinic_id ? get_field('street_address', $clinic_id) : '';
    return $address ? nl2br(esc_html($address)) : 'Address Coming Soon';
});

add_shortcode('eda_facebook', function() {
    $clinic_id = eda_get_active_clinic_id();
    $fb_url = $clinic_id ? get_field('facebook_url', $clinic_id) : ''; 
    $fb_url = $fb_url ?: 'https://facebook.com/default';
    return '<a href="' . esc_url($fb_url) . '" class="eda-facebook-target" target="_blank" rel="noopener">Facebook</a>';
});

add_shortcode('eda_instagram', function() {
    $clinic_id = eda_get_active_clinic_id();
    $ig_url = $clinic_id ? get_field('instagram_url', $clinic_id) : '';
    $ig_url = $ig_url ?: 'https://instagram.com/default';
    return '<a href="' . esc_url($ig_url) . '" class="eda-instagram-target" target="_blank" rel="noopener">Instagram</a>';
});

add_shortcode('eda_hours', function() {
    $clinic_id = eda_get_active_clinic_id();
    
    // Call the format schedule rules inside our modifier file
    $schedule = eda_format_weekly_schedule($clinic_id);
    if (empty($schedule)) return 'Call for schedule details.';

    // We introduce a clean wrapper class here so JavaScript has an explicit target 
    // that won't overwrite the core layout settings in Kadence!
    $html_output = '<div class="eda-hours-render-bridge">';
    $html_output .= '<ul class="eda-hours-list" style="list-style:none; padding:0; margin:0; line-height:1.8;">';
    foreach ($schedule as $day => $display_hours) {
        $html_output .= '<li><strong>' . esc_html($day) . ':</strong> ' . esc_html($display_hours) . '</li>';
    }
    $html_output .= '</ul>';
    $html_output .= '</div>';
    
    return $html_output;
});
// =========================================================================
// * SHORTCODE: AUTOMATIC CITY DROPDOWN GENERATOR
// =========================================================================
// Usage: [eda_location_dropdown] inside your Kadence Block Builder interface.
add_shortcode('eda_location_dropdown', function() {
    // 1. Look up the ID of the 'general' post so we know what to hide
    $excluded_post = get_page_by_path('general', OBJECT, 'clinics');
    $exclude_ids = array();
    
    if ($excluded_post) {
        $exclude_ids[] = $excluded_post->ID;
    }

    // 2. Build our database query rules
    $query_args = array(
        'post_type'      => 'clinics',
        'posts_per_page' => -1, // Get all clinics
        'post_status'    => 'publish',
        'orderby'        => 'title',
        'order'          => 'ASC'
    );

    // 3. If the general post exists, add the exclusion array block
    if (!empty($exclude_ids)) {
        $query_args['post__not_in'] = $exclude_ids;
    }

    $clinics_query = new WP_Query($query_args); // Execute the query with or without exclusions based on check

    $html = '<select id="eda-location-picker" style="flex: 1; padding: 14px 20px; font-family: sans-serif; font-size: 1rem; border: 1px solid #ccc; cursor: pointer; background: #fff;">';
    $html .= '<option value="">-- Select an Emergency Location --</option>';

    if ($clinics_query->have_posts()) {
        while ($clinics_query->have_posts()) {
            $clinics_query->the_post();
            $slug = esc_attr(get_post_field('post_name', get_the_ID()));
            $title = esc_html(get_the_title());
            $html .= '<option value="' . $slug . '">' . $title . '</option>';
        }
        wp_reset_postdata();
    }

    $html .= '</select>';
    return $html;
});