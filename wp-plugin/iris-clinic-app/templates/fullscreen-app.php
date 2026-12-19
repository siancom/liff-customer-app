<?php
/**
 * Template Name: Iris Clinic App — เต็มจอ (ไม่มีเมนูธีมมาบัง)
 */
if ( ! defined( 'ABSPATH' ) ) {
	exit;
}

$opts = get_option( Iris_Clinic_App_WP::OPTION_KEY, array() );
$opts = wp_parse_args( is_array( $opts ) ? $opts : array(), Iris_Clinic_App_WP::get_defaults() );

$page_param = isset( $_GET['page'] ) ? sanitize_key( wp_unslash( $_GET['page'] ) ) : $opts['default_page'];
$prod_param = isset( $_GET['productId'] ) ? sanitize_text_field( wp_unslash( $_GET['productId'] ) ) : '';

$url_args = array(
	'embed' => 'wp',
	'page'  => $page_param ? $page_param : 'shop',
);
if ( ! empty( $prod_param ) ) {
	$url_args['productId'] = $prod_param;
}
$app_src = add_query_arg( $url_args, trailingslashit( $opts['app_url'] ) );
$show_back = ( '1' === ( $opts['show_back_button'] ?? '1' ) );
?><!doctype html>
<html <?php language_attributes(); ?>>
<head>
	<meta charset="<?php bloginfo( 'charset' ); ?>" />
	<meta name="viewport" content="width=device-width, initial-scale=1.0, maximum-scale=1.0, user-scalable=no, viewport-fit=cover" />
	<meta name="apple-mobile-web-app-capable" content="yes" />
	<meta name="mobile-web-app-capable" content="yes" />
	<meta name="apple-mobile-web-app-status-bar-style" content="black-translucent" />
	<meta name="apple-mobile-web-app-title" content="IRIS สมุย" />
	<meta name="theme-color" content="#0f1b4c" />
	<link rel="apple-touch-icon" href="<?php echo esc_url( IRIS_CLINIC_WP_URL . 'assets/apple-touch-icon.png' ); ?>" />
	<link rel="apple-touch-icon" sizes="180x180" href="<?php echo esc_url( IRIS_CLINIC_WP_URL . 'assets/apple-touch-icon.png' ); ?>" />
	<link rel="icon" type="image/png" sizes="192x192" href="<?php echo esc_url( IRIS_CLINIC_WP_URL . 'assets/pwa-192.png' ); ?>" />
	<link rel="manifest" href="<?php echo esc_url( add_query_arg( array( 'iris_manifest' => '1', 'start' => get_permalink() ), home_url( '/' ) ) ); ?>" />
	<title><?php echo esc_html( get_the_title() . ' — ' . get_bloginfo( 'name' ) ); ?></title>
	<style>
		html, body {
			margin: 0 !important;
			padding: 0 !important;
			width: 100%;
			height: 100%;
			height: 100dvh;
			overflow: hidden;
			background: #f8fafc;
		}
		.iris-full-frame {
			position: fixed;
			inset: 0;
			width: 100%;
			height: 100%;
			height: 100dvh;
			border: 0;
			display: block;
			background: #ffffff;
			z-index: 10;
		}
		.iris-back-pill {
			position: fixed;
			top: max(10px, env(safe-area-inset-top));
			left: 10px;
			z-index: 99;
			background: rgba(15, 23, 42, 0.72);
			color: #ffffff;
			text-decoration: none;
			font-family: -apple-system, BlinkMacSystemFont, sans-serif;
			font-size: 12px;
			font-weight: 700;
			padding: 6px 12px;
			border-radius: 999px;
			backdrop-filter: blur(6px);
			box-shadow: 0 4px 12px rgba(0, 0, 0, 0.2);
		}
		.iris-back-pill:hover {
			background: rgba(15, 23, 42, 0.92);
			color: #ffffff;
		}
	</style>
</head>
<body>
	<?php if ( $show_back ) : ?>
		<a class="iris-back-pill" href="<?php echo esc_url( home_url( '/' ) ); ?>">← กลับหน้าเว็บ</a>
	<?php endif; ?>
	<iframe
		class="iris-full-frame"
		src="<?php echo esc_url( $app_src ); ?>"
		title="Iris Clinic Shop & App"
		allow="camera; clipboard-write; web-share"
	></iframe>
</body>
</html>

