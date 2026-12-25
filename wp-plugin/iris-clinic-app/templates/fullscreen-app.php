<?php
/**
 * Template Name: Iris Clinic App — เว็บไซต์เดสก์ท็อป & มือถือเต็มจอ (DBD & PDPA Ready)
 */
if ( ! defined( 'ABSPATH' ) ) {
	exit;
}

$opts = get_option( Iris_Clinic_App_WP::OPTION_KEY, array() );
$opts = wp_parse_args( is_array( $opts ) ? $opts : array(), Iris_Clinic_App_WP::get_defaults() );

$page_param = isset( $_GET['page'] ) ? sanitize_key( wp_unslash( $_GET['page'] ) ) : $opts['default_page'];
$prod_param = isset( $_GET['productId'] ) ? sanitize_text_field( wp_unslash( $_GET['productId'] ) ) : '';
$ref_param  = isset( $_GET['ref'] ) ? sanitize_text_field( wp_unslash( $_GET['ref'] ) ) : '';

$url_args = array(
	'embed' => 'wp',
	'page'  => $page_param ? $page_param : 'shop',
);
if ( ! empty( $prod_param ) ) {
	$url_args['productId'] = $prod_param;
}
if ( ! empty( $ref_param ) ) {
	$url_args['ref'] = $ref_param;
}
$app_src    = add_query_arg( $url_args, trailingslashit( $opts['app_url'] ) );
$brand      = ! empty( $opts['legal_brand_name'] ) ? $opts['legal_brand_name'] : 'ศูนย์ความงามไอริสเกาะสมุย';
$address    = ! empty( $opts['legal_address'] ) ? $opts['legal_address'] : 'ต.บ่อผุด อ.เกาะสมุย จ.สุราษฎร์ธานี 84320';
$phone      = ! empty( $opts['legal_phone'] ) ? $opts['legal_phone'] : '081-509-3284';
$email      = ! empty( $opts['legal_email'] ) ? $opts['legal_email'] : 'siancom52@gmail.com';
$line_id    = ! empty( $opts['legal_line_id'] ) ? $opts['legal_line_id'] : '@irisclinic';
$hours      = ! empty( $opts['business_hours'] ) ? $opts['business_hours'] : 'เปิดบริการทุกวัน 10:00 – 20:00 น.';
$dbd_no     = ! empty( $opts['dbd_reg_no'] ) ? $opts['dbd_reg_no'] : '';
$dbd_badge  = ! empty( $opts['dbd_badge_html'] ) ? $opts['dbd_badge_html'] : '';
$logo_url   = IRIS_CLINIC_WP_URL . 'assets/pwa-192.png';
$legal_ids  = get_option( Iris_Clinic_Legal_Pages::LEGAL_OPTION_KEY, array() );

$legal_nav = array(
	'about'      => array( 'label' => 'เกี่ยวกับเรา & วิธีสั่งซื้อ', 'slug' => 'about-contact-iris' ),
	'privacy'    => array( 'label' => 'นโยบายความเป็นส่วนตัว (PDPA)', 'slug' => 'privacy-policy-iris' ),
	'terms'      => array( 'label' => 'ข้อกำหนดและเงื่อนไข', 'slug' => 'terms-and-conditions-iris' ),
	'shipping'   => array( 'label' => 'การจัดส่งและการคืนสินค้า', 'slug' => 'shipping-return-policy-iris' ),
	'cookies'    => array( 'label' => 'นโยบายคุกกี้', 'slug' => 'cookie-policy-iris' ),
	'disclaimer' => array( 'label' => 'คำชี้แจงผลิตภัณฑ์', 'slug' => 'medical-disclaimer-iris' ),
);
$get_legal_url = function( $key ) use ( $legal_ids, $legal_nav ) {
	$pid = ! empty( $legal_ids[ $key ] ) ? absint( $legal_ids[ $key ] ) : 0;
	if ( $pid && 'publish' === get_post_status( $pid ) ) {
		return get_permalink( $pid );
	}
	return home_url( '/' . $legal_nav[ $key ]['slug'] . '/' );
};
?><!doctype html>
<html <?php language_attributes(); ?>>
<head>
	<meta charset="<?php bloginfo( 'charset' ); ?>" />
	<meta name="viewport" content="width=device-width, initial-scale=1.0, viewport-fit=cover" />
	<meta name="description" content="<?php echo esc_attr( $brand . ' — ร้านค้าผลิตภัณฑ์ดูแลผิวสมุนไพรและศูนย์ความงามออนไลน์ จองคิวทรีทเม้นต์ เช็คสิทธิ์ VIP โทร ' . $phone ); ?>" />
	<meta name="apple-mobile-web-app-capable" content="yes" />
	<meta name="mobile-web-app-capable" content="yes" />
	<meta name="apple-mobile-web-app-status-bar-style" content="black-translucent" />
	<meta name="apple-mobile-web-app-title" content="IRIS สมุย" />
	<meta name="theme-color" content="#090e2c" />
	<link rel="apple-touch-icon" href="<?php echo esc_url( IRIS_CLINIC_WP_URL . 'assets/apple-touch-icon.png' ); ?>" />
	<link rel="apple-touch-icon" sizes="180x180" href="<?php echo esc_url( IRIS_CLINIC_WP_URL . 'assets/apple-touch-icon.png' ); ?>" />
	<link rel="icon" type="image/png" sizes="192x192" href="<?php echo esc_url( $logo_url ); ?>" />
	<link rel="manifest" href="<?php echo esc_url( add_query_arg( array( 'iris_manifest' => '1', 'start' => get_permalink() ), home_url( '/' ) ) ); ?>" />
	<title><?php echo esc_html( $brand . ' — ร้านค้าออนไลน์ & ศูนย์ความงาม' ); ?></title>
	<style>
		*,*::before,*::after{box-sizing:border-box;}
		html,body{margin:0;padding:0;font-family:-apple-system,BlinkMacSystemFont,'Prompt','Sarabun','Segoe UI',sans-serif;background:#f1f5f9;color:#0f172a;-webkit-font-smoothing:antialiased;}

		/* ================= DESKTOP WEBSITE LAYOUT (>= 960px) ================= */
		.iris-desktop-header{display:none;background:linear-gradient(135deg,#090e2c 0%,#14235e 100%);color:#fff;border-bottom:2px solid rgba(251,191,36,0.45);position:sticky;top:0;z-index:100;box-shadow:0 6px 24px rgba(9,14,44,0.18);}
		.iris-desktop-header-inner{max-width:1360px;margin:0 auto;padding:12px 24px;display:flex;align-items:center;justify-content:space-between;gap:16px;}
		.iris-brand-wrap{display:flex;align-items:center;gap:12px;text-decoration:none;color:#fff;}
		.iris-brand-logo{width:44px;height:44px;border-radius:12px;border:1.5px solid rgba(251,191,36,0.6);box-shadow:0 4px 12px rgba(0,0,0,0.25);}
		.iris-nav-links{display:flex;align-items:center;gap:6px;flex-wrap:wrap;}
		.iris-nav-btn{color:#e2e8f0;text-decoration:none;font-size:13px;font-weight:700;padding:8px 13px;border-radius:10px;border:1px solid transparent;background:transparent;cursor:pointer;transition:all .15s;font-family:inherit;}
		.iris-nav-btn:hover,.iris-nav-btn.active{background:rgba(251,191,36,0.16);color:#fcd34d;border-color:rgba(251,191,36,0.35);}
		.iris-contact-pill{background:linear-gradient(135deg,#f59e0b,#fbbf24);color:#090e2c;font-weight:900;font-size:12px;padding:8px 14px;border-radius:999px;text-decoration:none;white-space:nowrap;}

		.iris-shell{width:100%;height:100dvh;display:flex;flex-direction:column;}
		.iris-sidebar{display:none;}
		.iris-app-stage{flex:1;display:flex;flex-direction:column;position:relative;min-height:0;}
		.iris-stage-toolbar{display:none;}
		.iris-iframe-wrap{flex:1;position:relative;min-height:0;}
		.iris-app-frame{width:100%;height:100%;border:0;display:block;background:#fff;}

		/* Mobile slim DBD/PDPA footer bar */
		.iris-mobile-legal-bar{background:#090e2c;color:#cbd5e1;font-size:10.5px;padding:6px 10px;display:flex;align-items:center;justify-content:space-between;gap:8px;border-top:1px solid rgba(251,191,36,0.3);flex-shrink:0;}
		.iris-mobile-legal-bar a,.iris-mobile-legal-bar button{color:#fcd34d;text-decoration:none;background:none;border:none;font-size:10.5px;font-weight:700;cursor:pointer;padding:0;font-family:inherit;}

		/* Desktop Footer */
		.iris-desktop-footer{display:none;background:#090e2c;color:#cbd5e1;border-top:2px solid rgba(251,191,36,0.35);padding:32px 24px 24px;margin-top:28px;}
		.iris-footer-grid{max-width:1360px;margin:0 auto;display:grid;grid-template-columns:1.4fr 1fr 1fr;gap:28px;font-size:13px;line-height:1.7;}
		.iris-footer-grid h4{margin:0 0 10px;color:#fcd34d;font-size:14px;font-weight:900;}
		.iris-footer-grid a{color:#cbd5e1;text-decoration:none;display:block;padding:2px 0;}
		.iris-footer-grid a:hover{color:#fcd34d;text-decoration:underline;}
		.iris-footer-bottom{max-width:1360px;margin:22px auto 0;padding-top:16px;border-top:1px solid rgba(255,255,255,0.12);display:flex;justify-content:space-between;align-items:center;flex-wrap:wrap;gap:12px;font-size:12px;color:#94a3b8;}

		@media (min-width: 960px) {
			html,body{height:auto;overflow-y:auto;}
			.iris-desktop-header{display:block;}
			.iris-mobile-legal-bar{display:none;}
			.iris-desktop-footer{display:block;}
			.iris-shell{max-width:1360px;height:auto;margin:22px auto 0;padding:0 24px;flex-direction:row;align-items:flex-start;gap:22px;}
			.iris-sidebar{display:flex;flex-direction:column;gap:16px;width:330px;flex-shrink:0;}
			.iris-card{background:#fff;border:1px solid #e2e8f0;border-radius:20px;padding:18px;box-shadow:0 4px 16px rgba(15,23,42,0.05);}
			.iris-card h3{margin:0 0 10px;font-size:14px;font-weight:900;color:#090e2c;display:flex;align-items:center;gap:6px;}
			.iris-info-line{font-size:12.5px;color:#334155;line-height:1.65;margin:4px 0;}
			.iris-badge-box{background:linear-gradient(135deg,#f0fdfa,#ecfdf5);border:1px solid #99f6e4;border-radius:14px;padding:12px;text-align:center;}
			.iris-app-stage{background:#fff;border:1px solid #cbd5e1;border-radius:24px;overflow:hidden;box-shadow:0 16px 40px rgba(15,23,42,0.08);}
			.iris-stage-toolbar{display:flex;align-items:center;justify-content:space-between;gap:10px;padding:10px 16px;background:#f8fafc;border-bottom:1px solid #e2e8f0;}
			.iris-stage-tabs{display:flex;gap:6px;}
			.iris-stage-tab{border:1px solid #cbd5e1;background:#fff;color:#334155;font-size:12px;font-weight:800;padding:6px 12px;border-radius:10px;cursor:pointer;font-family:inherit;}
			.iris-stage-tab:hover,.iris-stage-tab.active{background:#090e2c;color:#fcd34d;border-color:#090e2c;}
			.iris-iframe-wrap{height:calc(100vh - 165px);min-height:700px;}
			.iris-app-stage.is-fullscreen{position:fixed;inset:0;z-index:2147483644;border-radius:0;border:0;}
			.iris-app-stage.is-fullscreen .iris-iframe-wrap{height:calc(100vh - 48px);}
		}
	</style>
</head>
<body>
	<!-- ================= DESKTOP TOP NAVIGATION ================= -->
	<header class="iris-desktop-header">
		<div class="iris-desktop-header-inner">
			<a class="iris-brand-wrap" href="<?php echo esc_url( home_url( '/' ) ); ?>">
				<img class="iris-brand-logo" src="<?php echo esc_url( $logo_url ); ?>" alt="<?php echo esc_attr( $brand ); ?>" />
				<div>
					<div style="font-size:16px;font-weight:900;color:#fcd34d;line-height:1.2;"><?php echo esc_html( $brand ); ?></div>
					<div style="font-size:11px;color:#cbd5e1;">ร้านค้าออนไลน์ &amp; บริการความงามครบวงจร • เกาะสมุย</div>
				</div>
			</a>
			<nav class="iris-nav-links" aria-label="เมนูหลัก">
				<button type="button" class="iris-nav-btn active" onclick="irisSwitchAppPage('shop', this)">🛒 ร้านค้าออนไลน์</button>
				<button type="button" class="iris-nav-btn" onclick="irisSwitchAppPage('booking', this)">📅 จองคิวทรีทเม้นต์</button>
				<button type="button" class="iris-nav-btn" onclick="irisSwitchAppPage('home', this)">👑 สมาชิก VIP</button>
				<a class="iris-nav-btn" href="<?php echo esc_url( $get_legal_url( 'about' ) ); ?>">📖 วิธีสั่งซื้อ &amp; ติดต่อเรา</a>
				<a class="iris-nav-btn" href="<?php echo esc_url( $get_legal_url( 'privacy' ) ); ?>">⚖️ นโยบาย PDPA</a>
				<a class="iris-contact-pill" href="tel:<?php echo esc_attr( preg_replace( '/\D+/', '', $phone ) ); ?>">📞 <?php echo esc_html( $phone ); ?></a>
			</nav>
		</div>
	</header>

	<!-- ================= MAIN SHELL (DESKTOP 2-COL / MOBILE FULLSCREEN) ================= -->
	<main class="iris-shell">
		<!-- Desktop Info & DBD Compliance Sidebar -->
		<aside class="iris-sidebar">
			<div class="iris-card">
				<h3>🏪 ข้อมูลผู้ประกอบการ (DBD Verified Info)</h3>
				<div class="iris-info-line"><strong>ชื่อร้าน:</strong> <?php echo esc_html( $brand ); ?></div>
				<?php if ( $dbd_no ) : ?>
					<div class="iris-info-line"><strong>เลขทะเบียนพาณิชย์:</strong> <?php echo esc_html( $dbd_no ); ?></div>
				<?php endif; ?>
				<div class="iris-info-line"><strong>ที่อยู่:</strong> <?php echo esc_html( $address ); ?></div>
				<div class="iris-info-line"><strong>โทร:</strong> <a href="tel:<?php echo esc_attr( preg_replace( '/\D+/', '', $phone ) ); ?>" style="color:#0f766e;font-weight:800;text-decoration:none;"><?php echo esc_html( $phone ); ?></a></div>
				<div class="iris-info-line"><strong>อีเมล:</strong> <a href="mailto:<?php echo esc_attr( $email ); ?>" style="color:#0f766e;font-weight:700;text-decoration:none;"><?php echo esc_html( $email ); ?></a></div>
				<div class="iris-info-line"><strong>LINE OA:</strong> <?php echo esc_html( $line_id ); ?></div>
				<div class="iris-info-line"><strong>เวลาทำการ:</strong> <?php echo esc_html( $hours ); ?></div>
			</div>

			<div class="iris-card">
				<h3>💳 การสั่งซื้อ ชำระเงิน &amp; จัดส่ง</h3>
				<div class="iris-info-line">1. เลือกสินค้าหรือคอร์สในหน้าจอร้านค้าด้านขวา</div>
				<div class="iris-info-line">2. ชำระผ่าน <strong>โอนบัญชี / QR PromptPay / เก็บเงินปลายทาง (COD)</strong></div>
				<div class="iris-info-line">3. จัดส่งพัสดุทั่วประเทศภายใน 1–3 วันทำการ พร้อมแจ้งเลขพัสดุ</div>
				<div style="margin-top:10px;">
					<a href="<?php echo esc_url( $get_legal_url( 'shipping' ) ); ?>" style="font-size:12px;font-weight:800;color:#0f766e;text-decoration:none;">อ่านเงื่อนไขการจัดส่ง &amp; คืนเงิน →</a>
				</div>
			</div>

			<div class="iris-card">
				<h3>🛡️ ความน่าเชื่อถือ &amp; กฎหมาย PDPA</h3>
				<div class="iris-badge-box">
					<?php if ( ! empty( $dbd_badge ) ) : ?>
						<div class="iris-dbd-trustmark"><?php echo $dbd_badge; // phpcs:ignore WordPress.Security.EscapeOutput.OutputNotEscaped ?></div>
					<?php else : ?>
						<div style="font-size:12px;font-weight:900;color:#0f766e;">✓ พาณิชย์อิเล็กทรอนิกส์จดทะเบียน</div>
						<div style="font-size:11px;color:#475569;margin-top:3px;"><?php echo esc_html( $brand ); ?></div>
						<div style="font-size:10.5px;color:#059669;margin-top:4px;font-weight:700;">🔒 SSL HTTPS &amp; ปฏิบัติตาม พ.ร.บ. PDPA พ.ศ. 2562</div>
					<?php endif; ?>
				</div>
				<div style="margin-top:12px;display:flex;flex-direction:column;gap:5px;font-size:12px;">
					<?php foreach ( $legal_nav as $k => $item ) : ?>
						<a href="<?php echo esc_url( $get_legal_url( $k ) ); ?>" style="color:#334155;text-decoration:none;font-weight:600;">• <?php echo esc_html( $item['label'] ); ?></a>
					<?php endforeach; ?>
					<button type="button" onclick="window.irisOpenCookieSettings && window.irisOpenCookieSettings()" style="margin-top:6px;text-align:left;background:#f1f5f9;border:1px solid #cbd5e1;border-radius:10px;padding:7px 10px;font-size:11.5px;font-weight:800;color:#0f172a;cursor:pointer;font-family:inherit;">🍪 ตั้งค่าคุกกี้ (PDPA)</button>
				</div>
			</div>
		</aside>

		<!-- Interactive App & Shop Stage -->
		<section id="iris_app_stage" class="iris-app-stage">
			<div class="iris-stage-toolbar">
				<div class="iris-stage-tabs">
					<button type="button" class="iris-stage-tab active" onclick="irisSwitchAppPage('shop', this)">🛒 ร้านค้าสินค้า &amp; คอร์ส</button>
					<button type="button" class="iris-stage-tab" onclick="irisSwitchAppPage('booking', this)">📅 จองคิว</button>
					<button type="button" class="iris-stage-tab" onclick="irisSwitchAppPage('home', this)">👑 บัตรสมาชิก VIP</button>
					<button type="button" class="iris-stage-tab" onclick="irisSwitchAppPage('help', this)">❓ ช่วยเหลือ</button>
				</div>
				<button type="button" class="iris-stage-tab" onclick="irisToggleDesktopFullscreen()">⛶ ขยายเต็มจอ</button>
			</div>
			<div class="iris-iframe-wrap">
				<iframe
					id="iris_main_iframe"
					class="iris-app-frame"
					src="<?php echo esc_url( $app_src ); ?>"
					title="<?php echo esc_attr( $brand ); ?> — Online Shop &amp; App"
					allow="camera; clipboard-write; web-share"
				></iframe>
			</div>
		</section>

		<!-- Mobile Slim Legal & DBD Footer -->
		<div class="iris-mobile-legal-bar">
			<span style="white-space:nowrap;overflow:hidden;text-overflow:ellipsis;"><?php echo esc_html( $brand ); ?> • <?php echo esc_html( $phone ); ?></span>
			<div style="display:flex;gap:8px;flex-shrink:0;">
				<a href="<?php echo esc_url( $get_legal_url( 'about' ) ); ?>">ติดต่อเรา</a>
				<a href="<?php echo esc_url( $get_legal_url( 'privacy' ) ); ?>">PDPA</a>
				<button type="button" onclick="window.irisOpenCookieSettings && window.irisOpenCookieSettings()">🍪 คุกกี้</button>
			</div>
		</div>
	</main>

	<!-- ================= DESKTOP DBD & PDPA FOOTER ================= -->
	<footer class="iris-desktop-footer">
		<div class="iris-footer-grid">
			<div>
				<h4><?php echo esc_html( $brand ); ?></h4>
				<div>ศูนย์ความงามและจำหน่ายผลิตภัณฑ์ดูแลผิวสมุนไพรธรรมชาติ เกาะสมุย บริการสั่งซื้อออนไลน์และจองคิวทรีทเม้นต์อย่างเป็นทางการ</div>
				<div style="margin-top:8px;">
					<strong>สถานที่ติดต่อ:</strong> <?php echo esc_html( $address ); ?><br/>
					<strong>โทรศัพท์:</strong> <?php echo esc_html( $phone ); ?> &nbsp;|&nbsp; <strong>อีเมล:</strong> <?php echo esc_html( $email ); ?><br/>
					<strong>เวลาทำการ:</strong> <?php echo esc_html( $hours ); ?>
				</div>
			</div>
			<div>
				<h4>เอกสารกฎหมาย &amp; ความเป็นส่วนตัว (PDPA)</h4>
				<?php foreach ( $legal_nav as $k => $item ) : ?>
					<a href="<?php echo esc_url( $get_legal_url( $k ) ); ?>"><?php echo esc_html( $item['label'] ); ?></a>
				<?php endforeach; ?>
			</div>
			<div>
				<h4>ความน่าเชื่อถือ &amp; สิทธิ์เจ้าของข้อมูล</h4>
				<div>เว็บไซต์นี้ดำเนินการภายใต้ พ.ร.บ. คุ้มครองข้อมูลส่วนบุคคล พ.ศ. 2562 (PDPA) และมาตรฐานพาณิชย์อิเล็กทรอนิกส์ กรมพัฒนาธุรกิจการค้า (DBD)</div>
				<button type="button" onclick="window.irisOpenCookieSettings && window.irisOpenCookieSettings()" style="margin-top:10px;background:rgba(251,191,36,0.18);color:#fcd34d;border:1px solid rgba(251,191,36,0.45);border-radius:10px;padding:7px 14px;font-size:12px;font-weight:800;cursor:pointer;font-family:inherit;">🍪 จัดการความยินยอมคุกกี้ (PDPA)</button>
				<?php if ( ! empty( $dbd_badge ) ) : ?>
					<div style="margin-top:12px;"><?php echo $dbd_badge; // phpcs:ignore WordPress.Security.EscapeOutput.OutputNotEscaped ?></div>
				<?php endif; ?>
			</div>
		</div>
		<div class="iris-footer-bottom">
			<span>© <?php echo esc_html( wp_date( 'Y' ) ); ?> <?php echo esc_html( $brand ); ?>. สงวนลิขสิทธิ์ทั้งหมด</span>
			<span>ติดต่อเจ้าหน้าที่คุ้มครองข้อมูล (DPO): <?php echo esc_html( $email ); ?> | โทร <?php echo esc_html( $phone ); ?></span>
		</div>
	</footer>

	<script>
	var irisBaseAppUrl = <?php echo wp_json_encode( trailingslashit( $opts['app_url'] ) ); ?>;
	function irisSwitchAppPage(pageName, btnEl) {
		var frame = document.getElementById('iris_main_iframe');
		if (frame) {
			frame.src = irisBaseAppUrl + '?embed=wp&page=' + encodeURIComponent(pageName);
		}
		if (btnEl) {
			var siblings = btnEl.parentNode.querySelectorAll('button');
			siblings.forEach(function(b){ b.classList.remove('active'); });
			btnEl.classList.add('active');
		}
	}
	function irisToggleDesktopFullscreen() {
		var stage = document.getElementById('iris_app_stage');
		if (stage) stage.classList.toggle('is-fullscreen');
	}
	</script>

	<?php Iris_Clinic_PDPA_Cookie_Banner::render( $opts ); ?>
</body>
</html>
