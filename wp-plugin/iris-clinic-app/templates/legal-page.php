<?php
/**
 * Standalone Clean Legal Page Template for Iris Clinic App
 * แสดงผลหน้าเอกสารกฎหมายทั้ง 5 หน้าอย่างสวยงามโดยไม่ติดปัญหาธีม WordPress ไม่แสดง the_content()
 */
if ( ! defined( 'ABSPATH' ) ) {
	exit;
}

global $post;
$page_title   = $post ? get_the_title( $post->ID ) : 'เอกสารกฎหมาย';
$page_content = $post ? apply_filters( 'the_content', $post->post_content ) : '';
$site_name    = get_bloginfo( 'name' );
$apple_icon   = IRIS_CLINIC_WP_URL . 'assets/apple-touch-icon.png';
$legal_bar    = Iris_Clinic_Legal_Pages::render_legal_links_shortcode();
?><!doctype html>
<html <?php language_attributes(); ?>>
<head>
	<meta charset="<?php bloginfo( 'charset' ); ?>" />
	<meta name="viewport" content="width=device-width, initial-scale=1.0, viewport-fit=cover" />
	<meta name="theme-color" content="#0f766e" />
	<link rel="icon" type="image/png" href="<?php echo esc_url( $apple_icon ); ?>" />
	<title><?php echo esc_html( $page_title . ' — ' . $site_name ); ?></title>
	<style>
		* { box-sizing: border-box; }
		body {
			margin: 0;
			padding: 0;
			font-family: 'Sukhumvit Set', 'Sarabun', -apple-system, BlinkMacSystemFont, 'Segoe UI', sans-serif;
			background: #f1f5f9;
			color: #1e293b;
			line-height: 1.75;
		}
		.iris-legal-header {
			background: linear-gradient(135deg, #0f172a 0%, #0f766e 100%);
			color: #ffffff;
			padding: 16px 20px;
			position: sticky;
			top: 0;
			z-index: 20;
			box-shadow: 0 4px 16px rgba(15, 23, 42, 0.14);
		}
		.iris-legal-header-inner {
			max-width: 860px;
			margin: 0 auto;
			display: flex;
			flex-wrap: wrap;
			align-items: center;
			justify-content: space-between;
			gap: 10px;
		}
		.iris-legal-brand {
			display: flex;
			align-items: center;
			gap: 10px;
			text-decoration: none;
			color: #ffffff;
		}
		.iris-legal-brand img {
			width: 36px;
			height: 36px;
			border-radius: 10px;
			display: block;
		}
		.iris-legal-brand strong {
			font-size: 15px;
			display: block;
			line-height: 1.2;
		}
		.iris-legal-brand span {
			font-size: 11px;
			color: #99f6e4;
		}
		.iris-legal-nav {
			display: flex;
			gap: 8px;
		}
		.iris-legal-btn {
			background: rgba(255, 255, 255, 0.14);
			border: 1px solid rgba(255, 255, 255, 0.25);
			color: #ffffff;
			text-decoration: none;
			font-size: 12px;
			font-weight: 700;
			padding: 7px 14px;
			border-radius: 999px;
		}
		.iris-legal-btn:hover {
			background: rgba(255, 255, 255, 0.24);
		}
		.iris-legal-main {
			max-width: 860px;
			margin: 24px auto 40px;
			padding: 0 14px;
		}
		.iris-legal-card {
			background: #ffffff;
			border: 1px solid #e2e8f0;
			border-radius: 20px;
			padding: 26px 24px 32px;
			box-shadow: 0 8px 28px rgba(15, 23, 42, 0.06);
		}
		@media (min-width: 640px) {
			.iris-legal-card { padding: 36px 42px 42px; }
		}
		.iris-legal-card h1 {
			margin: 0 0 14px 0;
			font-size: 22px;
			line-height: 1.35;
			color: #0f766e;
			border-bottom: 2px solid #ccfbf1;
			padding-bottom: 12px;
		}
		.iris-legal-card h3 {
			margin: 22px 0 8px;
			font-size: 16px;
			color: #0f172a;
		}
		.iris-legal-card ul {
			padding-left: 20px;
			margin: 6px 0 14px;
		}
		.iris-legal-card li {
			margin-bottom: 6px;
		}
		.iris-legal-card code {
			background: #f1f5f9;
			padding: 2px 6px;
			border-radius: 6px;
			font-size: 12px;
		}
		.iris-legal-footer {
			margin-top: 24px;
			border-radius: 16px;
			overflow: hidden;
			border: 1px solid #e2e8f0;
		}
	</style>
</head>
<body>
	<header class="iris-legal-header">
		<div class="iris-legal-header-inner">
			<a class="iris-legal-brand" href="<?php echo esc_url( home_url( '/' ) ); ?>">
				<img src="<?php echo esc_url( $apple_icon ); ?>" alt="Iris Clinic" />
				<div>
					<strong><?php echo esc_html( $site_name ? $site_name : 'Iris Clinic' ); ?></strong>
					<span>เอกสารนโยบายและข้อกำหนดทางกฎหมาย</span>
				</div>
			</a>
			<div class="iris-legal-nav">
				<a class="iris-legal-btn" href="<?php echo esc_url( home_url( '/shopping/' ) ); ?>">🛒 กลับหน้าร้านค้า</a>
				<a class="iris-legal-btn" href="<?php echo esc_url( home_url( '/' ) ); ?>">🏠 หน้าแรก</a>
			</div>
		</div>
	</header>

	<main class="iris-legal-main">
		<article class="iris-legal-card">
			<h1><?php echo esc_html( $page_title ); ?></h1>
			<?php echo $page_content; // phpcs:ignore WordPress.Security.EscapeOutput.OutputNotEscaped ?>
		</article>

		<?php if ( ! empty( $legal_bar ) ) : ?>
			<div class="iris-legal-footer">
				<?php echo $legal_bar; // phpcs:ignore WordPress.Security.EscapeOutput.OutputNotEscaped ?>
			</div>
		<?php endif; ?>
	</main>
	<?php Iris_Clinic_PDPA_Cookie_Banner::render(); ?>
</body>
</html>

