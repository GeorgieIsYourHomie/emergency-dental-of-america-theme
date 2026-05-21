<?php
// * ENQUEUE THEME SCRIPTS & STYLES
// Manages the compilation, dependencies, and execution order of static client assets.

// Pull in backend files
require_once get_stylesheet_directory() . '/snippets/clinic-location-shortcodes.php';
require_once get_stylesheet_directory() . '/snippets/clinic-location-api-modifier.php';

function emergency_dental_child_enqueue_assets() {
    $theme_version = wp_get_theme()->get('Version');

    // 1. Enqueue Child Theme Stylesheet
    wp_enqueue_style('kadence-child-style', get_stylesheet_uri(), array(), $theme_version);

    // 2. Enqueue Clinic Location Display Manager (Handles local user dropdown changes)
    wp_enqueue_script(
        'eda-clinic-location-display-manager',
        get_stylesheet_directory_uri() . '/assets/js/clinic-location-display-manager.js',
        array(), 
        $theme_version,
        true 
    );

    // 3. Enqueue Persona Router (Handles dynamic marketing headline text updates)
    wp_enqueue_script(
        'eda-persona-router',
        get_stylesheet_directory_uri() . '/assets/js/persona-router.js',
        array(), 
        $theme_version,
        true 
    );
}
add_action('wp_enqueue_scripts', 'emergency_dental_child_enqueue_assets', 20);