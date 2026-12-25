<?php
/**
 * Plugin Name: Iris Clinic App & Shop (Official)
 * Plugin URI:  https://iris-clinic-app.web.app/
 * Description: ยกหน้าร้านค้าและระบบทั้งหมดของ Iris Clinic มาใช้งานบน WordPress รองรับทั้งรูปแบบเว็บไซต์เดสก์ท็อปเต็มรูปแบบและแอพมือถือเต็มจอ พร้อมองค์ประกอบครบสำหรับการจดทะเบียน DBD Registered และกฎหมาย PDPA (แถบขอความยินยอมคุกกี้ + เอกสารกฎหมาย 6 หน้า)
 * Version:     2.0.2
 * Author:      ศูนย์ความงามไอริสเกาะสมุย
 * Text Domain: iris-clinic-app
 * Requires at least: 5.8
 * Requires PHP: 7.4
 */

if ( ! defined( 'ABSPATH' ) ) {
	exit;
}

define( 'IRIS_CLINIC_WP_VERSION', '2.0.2' );
define( 'IRIS_CLINIC_WP_URL', plugin_dir_url( __FILE__ ) );
define( 'IRIS_CLINIC_WP_DIR', plugin_dir_path( __FILE__ ) );

require_once IRIS_CLINIC_WP_DIR . 'includes/legal-pages.php';
require_once IRIS_CLINIC_WP_DIR . 'includes/pdpa-cookie-banner.php';

class Iris_Clinic_App_WP {

	const OPTION_KEY    = 'iris_clinic_app_wp_settings';
	const TEMPLATE_SLUG = 'iris-clinic-fullscreen.php';

	public function __construct() {
		add_action( 'admin_menu', array( $this, 'register_admin_menu' ) );
		add_action( 'admin_init', array( $this, 'register_settings' ) );
		add_action( 'admin_post_iris_install_legal_pages', array( $this, 'handle_install_legal_pages' ) );
		add_action( 'init', array( $this, 'maybe_serve_manifest' ) );
		add_action( 'wp_head', array( $this, 'inject_pwa_head_tags' ), 1 );
		add_action( 'wp_enqueue_scripts', array( $this, 'register_assets' ) );
		add_action( 'wp_footer', array( $this, 'render_floating_launcher' ) );
		add_action( 'wp_footer', array( $this, 'render_pdpa_cookie_banner' ), 99 );
		add_shortcode( 'iris_clinic_app', array( $this, 'render_shortcode' ) );
		add_shortcode( 'iris_shop', array( $this, 'render_shortcode' ) );
		add_shortcode( 'iris_legal_links', array( 'Iris_Clinic_Legal_Pages', 'render_legal_links_shortcode' ) );
		add_filter( 'plugin_action_links_' . plugin_basename( __FILE__ ), array( $this, 'add_settings_link' ) );

		// ลงทะเบียน Page Template เต็มจอ (ไม่มีเมนูบน/ล่างของธีม WordPress มาบัง)
		add_filter( 'theme_page_templates', array( $this, 'register_fullscreen_template' ) );
		add_filter( 'template_include', array( $this, 'load_fullscreen_template' ) );
	}

	public static function get_defaults() {
		return array(
			'render_mode'      => 'seamless',
			'default_page'     => 'shop',
			'app_url'          => 'https://iris-clinic-app.web.app/',
			'fullscreen_mode'  => '1',
			'show_back_button' => '1',
			'container_height' => '82dvh',
			'max_width'        => '100%',
			'floating_button'      => '1',
			'floating_label'       => '🛒 ร้านค้า / จองคิว Iris',
			'pdpa_cookie_banner'   => '1',
			'legal_brand_name'     => 'ศูนย์ความงามไอริสเกาะสมุย',
			'legal_address'        => '1/51 หมู่6 ถ.ทวีราษฎร์ภักดี ต.บ่อผุด อ.เกาะสมุย จ.สุราษฎร์ธานี 84320',
			'legal_phone'          => '081-509-3284',
			'legal_email'          => 'siancom52@gmail.com',
			'legal_line_id'        => '@mfm3842n',
			'business_hours'       => 'เปิดบริการทุกวัน 10:00 – 20:00 น.',
			'dbd_reg_no'           => '',
			'dbd_badge_html'       => '',
		);
	}

	public function render_pdpa_cookie_banner() {
		Iris_Clinic_PDPA_Cookie_Banner::render( $this->get_options() );
	}

	public function handle_install_legal_pages() {
		if ( ! current_user_can( 'manage_options' ) ) {
			wp_die( 'Unauthorized' );
		}
		check_admin_referer( 'iris_legal_pages_action', 'iris_legal_nonce' );
		$overwrite = ! empty( $_POST['overwrite_legal'] );
		$res       = Iris_Clinic_Legal_Pages::install_pages( $overwrite );
		$redirect  = add_query_arg(
			array(
				'page'          => 'iris-clinic-app',
				'legal_created' => $res['created'],
				'legal_updated' => $res['updated'],
			),
			admin_url( 'admin.php' )
		);
		wp_safe_redirect( $redirect );
		exit;
	}

	public function get_options() {
		$saved = get_option( self::OPTION_KEY, array() );
		if ( ! is_array( $saved ) ) {
			$saved = array();
		}
		return wp_parse_args( $saved, self::get_defaults() );
	}

	public function register_fullscreen_template( $templates ) {
		$templates[ self::TEMPLATE_SLUG ] = 'Iris Clinic App — เว็บเดสก์ท็อป & มือถือเต็มจอ (DBD + PDPA)';
		return $templates;
	}

	public function load_fullscreen_template( $template ) {
		if ( is_page() ) {
			$page_id = get_queried_object_id();
			$chosen  = get_page_template_slug( $page_id );
			if ( self::TEMPLATE_SLUG === $chosen ) {
				$file = IRIS_CLINIC_WP_DIR . 'templates/fullscreen-app.php';
				if ( file_exists( $file ) ) {
					return $file;
				}
			}

			// แสดงผลหน้าเอกสารกฎหมายทั้ง 5 หน้าด้วยเทมเพลตสะอาดของปลั๊กอินอัตโนมัติ (ไม่พึ่ง page.php ของธีม)
			$legal_ids   = get_option( Iris_Clinic_Legal_Pages::LEGAL_OPTION_KEY, array() );
			$legal_slugs = array(
				'about-contact-iris',
				'privacy-policy-iris',
				'terms-and-conditions-iris',
				'shipping-return-policy-iris',
				'cookie-policy-iris',
				'medical-disclaimer-iris',
			);
			$current_slug = get_post_field( 'post_name', $page_id );
			$is_legal_id  = is_array( $legal_ids ) && in_array( (int) $page_id, array_map( 'intval', $legal_ids ), true );
			if ( $is_legal_id || in_array( $current_slug, $legal_slugs, true ) ) {
				$legal_tpl = IRIS_CLINIC_WP_DIR . 'templates/legal-page.php';
				if ( file_exists( $legal_tpl ) ) {
					return $legal_tpl;
				}
			}
		}
		return $template;
	}

	public function add_settings_link( $links ) {
		$url = admin_url( 'admin.php?page=iris-clinic-app' );
		array_unshift( $links, '<a href="' . esc_url( $url ) . '">ตั้งค่า Iris App</a>' );
		return $links;
	}

	public function register_admin_menu() {
		add_menu_page(
			'Iris Clinic App & Shop',
			'Iris Clinic App',
			'manage_options',
			'iris-clinic-app',
			array( $this, 'render_admin_page' ),
			'dashicons-store',
			56
		);
	}

	public function register_settings() {
		register_setting(
			'iris_clinic_app_wp_group',
			self::OPTION_KEY,
			array( $this, 'sanitize_options' )
		);
	}

	public function sanitize_options( $input ) {
		$defaults      = self::get_defaults();
		$allowed_modes = array( 'seamless', 'native' );
		$allowed_pages = array( 'shop', 'home', 'booking', 'help' );

		return array(
			'render_mode'      => isset( $input['render_mode'] ) && in_array( $input['render_mode'], $allowed_modes, true ) ? $input['render_mode'] : $defaults['render_mode'],
			'default_page'     => isset( $input['default_page'] ) && in_array( $input['default_page'], $allowed_pages, true ) ? $input['default_page'] : $defaults['default_page'],
			'app_url'          => esc_url_raw( $input['app_url'] ?? $defaults['app_url'] ),
			'fullscreen_mode'  => ! empty( $input['fullscreen_mode'] ) ? '1' : '0',
			'show_back_button' => ! empty( $input['show_back_button'] ) ? '1' : '0',
			'container_height' => sanitize_text_field( $input['container_height'] ?? $defaults['container_height'] ),
			'max_width'        => sanitize_text_field( $input['max_width'] ?? $defaults['max_width'] ),
			'floating_button'    => ! empty( $input['floating_button'] ) ? '1' : '0',
			'floating_label'     => sanitize_text_field( $input['floating_label'] ?? $defaults['floating_label'] ),
			'pdpa_cookie_banner' => ! empty( $input['pdpa_cookie_banner'] ) ? '1' : '0',
			'legal_brand_name'   => sanitize_text_field( $input['legal_brand_name'] ?? $defaults['legal_brand_name'] ),
			'legal_address'      => sanitize_text_field( $input['legal_address'] ?? $defaults['legal_address'] ),
			'legal_phone'        => sanitize_text_field( $input['legal_phone'] ?? $defaults['legal_phone'] ),
			'legal_email'        => sanitize_email( $input['legal_email'] ?? $defaults['legal_email'] ),
			'legal_line_id'      => sanitize_text_field( $input['legal_line_id'] ?? $defaults['legal_line_id'] ),
			'business_hours'     => sanitize_text_field( $input['business_hours'] ?? $defaults['business_hours'] ),
			'dbd_reg_no'         => sanitize_text_field( $input['dbd_reg_no'] ?? '' ),
			'dbd_badge_html'     => wp_kses_post( $input['dbd_badge_html'] ?? '' ),
		);
	}

	public function maybe_serve_manifest() {
		if ( ! isset( $_GET['iris_manifest'] ) ) {
			return;
		}
		$start_url = ! empty( $_GET['start'] ) ? esc_url_raw( wp_unslash( $_GET['start'] ) ) : home_url( '/' );
		$manifest  = array(
			'name'             => 'IRIS Queen Nature ไอริสเกาะสมุย',
			'short_name'       => 'IRIS สมุย',
			'start_url'        => $start_url,
			'scope'            => home_url( '/' ),
			'display'          => 'standalone',
			'background_color' => '#090e2c',
			'theme_color'      => '#0f1b4c',
			'icons'            => array(
				array(
					'src'     => IRIS_CLINIC_WP_URL . 'assets/pwa-192.png',
					'sizes'   => '192x192',
					'type'    => 'image/png',
					'purpose' => 'any maskable',
				),
				array(
					'src'     => IRIS_CLINIC_WP_URL . 'assets/pwa-512.png',
					'sizes'   => '512x512',
					'type'    => 'image/png',
					'purpose' => 'any maskable',
				),
			),
		);
		nocache_headers();
		header( 'Content-Type: application/manifest+json; charset=utf-8' );
		echo wp_json_encode( $manifest );
		exit;
	}

	public function inject_pwa_head_tags() {
		$is_home_screen = is_front_page() || is_home();
		$has_shortcode  = false;
		$start_url      = home_url( '/' );

		if ( is_singular() ) {
			global $post;
			if ( $post ) {
				$has_shortcode = has_shortcode( $post->post_content, 'iris_clinic_app' ) || has_shortcode( $post->post_content, 'iris_shop' );
				if ( $has_shortcode && ! $is_home_screen ) {
					$start_url = get_permalink( $post->ID );
				}
			}
		}

		if ( ! $is_home_screen && ! $has_shortcode ) {
			return;
		}

		remove_action( 'wp_head', 'wp_site_icon', 99 );
		$apple_icon = IRIS_CLINIC_WP_URL . 'assets/apple-touch-icon.png';
		$icon_192   = IRIS_CLINIC_WP_URL . 'assets/pwa-192.png';
		$manifest   = add_query_arg(
			array(
				'iris_manifest' => '1',
				'start'         => $start_url,
			),
			home_url( '/' )
		);
		echo "\n<!-- IRIS Queen Nature PWA Home Screen Icon -->\n";
		echo '<link rel="apple-touch-icon" href="' . esc_url( $apple_icon ) . '" />' . "\n";
		echo '<link rel="apple-touch-icon" sizes="180x180" href="' . esc_url( $apple_icon ) . '" />' . "\n";
		echo '<link rel="apple-touch-icon-precomposed" sizes="180x180" href="' . esc_url( $apple_icon ) . '" />' . "\n";
		echo '<link rel="icon" type="image/png" sizes="192x192" href="' . esc_url( $icon_192 ) . '" />' . "\n";
		echo '<link rel="shortcut icon" href="' . esc_url( $icon_192 ) . '" />' . "\n";
		echo '<link rel="manifest" href="' . esc_url( $manifest ) . '" />' . "\n";
		echo '<meta name="apple-mobile-web-app-capable" content="yes" />' . "\n";
		echo '<meta name="mobile-web-app-capable" content="yes" />' . "\n";
		echo '<meta name="apple-mobile-web-app-status-bar-style" content="black-translucent" />' . "\n";
		echo '<meta name="apple-mobile-web-app-title" content="IRIS สมุย" />' . "\n";
		echo '<meta name="theme-color" content="#0f1b4c" />' . "\n";
	}

	public function register_assets() {
		wp_register_style(
			'iris-clinic-app-native-css',
			IRIS_CLINIC_WP_URL . 'assets/iris-app.css',
			array(),
			IRIS_CLINIC_WP_VERSION
		);
		wp_register_script(
			'iris-clinic-app-native-js',
			IRIS_CLINIC_WP_URL . 'assets/iris-app.js',
			array(),
			IRIS_CLINIC_WP_VERSION,
			true
		);
	}

	private function build_app_url( $base_url, $page, $product_id = '' ) {
		$url  = trailingslashit( $base_url );
		$args = array(
			'embed' => 'wp',
		);
		if ( ! empty( $page ) ) {
			$args['page'] = $page;
		}
		if ( ! empty( $product_id ) ) {
			$args['productId'] = $product_id;
		}
		return add_query_arg( $args, $url );
	}

	public function render_shortcode( $atts ) {
		$opts = $this->get_options();
		$atts = shortcode_atts(
			array(
				'mode'       => $opts['render_mode'],
				'page'       => $opts['default_page'],
				'fullscreen' => $opts['fullscreen_mode'],
				'back_btn'   => $opts['show_back_button'],
				'height'     => $opts['container_height'],
				'max_width'  => $opts['max_width'],
				'product_id' => '',
			),
			$atts,
			'iris_clinic_app'
		);

		if ( 'native' === $atts['mode'] ) {
			wp_enqueue_style( 'iris-clinic-app-native-css' );
			wp_enqueue_script( 'iris-clinic-app-native-js' );
			return sprintf(
				'<div class="iris-clinic-app-native-mount" data-page="%s" style="width:100%%;max-width:%s;margin:0 auto;min-height:600px;position:relative;"><div style="padding:36px;text-align:center;color:#64748b;font-family:sans-serif;">กำลังโหลดแอพ Iris Clinic...</div></div>',
				esc_attr( $atts['page'] ),
				esc_attr( $atts['max_width'] )
			);
		}

		$src = $this->build_app_url( $opts['app_url'], $atts['page'], $atts['product_id'] );

		// โหมดเต็มจออัตโนมัติ (ย้ายกรอบไปติด document.body + ใช้ !important และไม่มี newline กัน wpautop แทรก <p> จน iframe ยุบ!)
		if ( '1' === (string) $atts['fullscreen'] || 'true' === strtolower( (string) $atts['fullscreen'] ) ) {
			$overlay_id = 'iris_fs_' . wp_rand( 1000, 9999 );
			$apple_icon = IRIS_CLINIC_WP_URL . 'assets/apple-touch-icon.png?v=' . IRIS_CLINIC_WP_VERSION;
			$back_btn_html = '';
			if ( '1' === (string) $atts['back_btn'] ) {
				$back_btn_html = '<a href="' . esc_url( home_url( '/' ) ) . '" style="background:#334155;color:#fff;text-decoration:none;font-size:12px;font-weight:700;padding:5px 12px;border-radius:999px;display:inline-flex;align-items:center;">← กลับหน้าเว็บ</a>';
			} else {
				$back_btn_html = '<span style="font-size:13px;font-weight:800;color:#0f766e;">✨ Iris Clinic &amp; Shop</span>';
			}

			$html  = '<style>html,body{margin:0!important;padding:0!important;overflow:hidden!important;}#' . esc_attr( $overlay_id ) . ' iframe{width:100%!important;height:100%!important;max-height:none!important;min-height:0!important;border:0!important;margin:0!important;padding:0!important;display:block!important;}@media(min-width:1024px){#' . esc_attr( $overlay_id ) . '_topbar{display:none!important;}#' . esc_attr( $overlay_id ) . '_framewrap{height:100dvh!important;}}</style>';
			$html .= '<div id="' . esc_attr( $overlay_id ) . '" class="iris-clinic-fullscreen-overlay" style="position:fixed!important;top:0!important;left:0!important;right:0!important;bottom:0!important;width:100vw!important;height:100vh!important;height:100dvh!important;z-index:2147483640!important;background:#f8fafc!important;margin:0!important;padding:0!important;display:flex!important;flex-direction:column!important;box-sizing:border-box!important;font-family:-apple-system,BlinkMacSystemFont,sans-serif!important;">';
			$html .= '<div id="' . esc_attr( $overlay_id ) . '_topbar" style="height:46px;min-height:46px;background:#ffffff;border-bottom:1px solid #e2e8f0;padding:0 12px;display:flex;align-items:center;justify-content:space-between;flex-shrink:0;box-sizing:border-box;">';
			$html .= $back_btn_html;
			$html .= '<button type="button" id="' . esc_attr( $overlay_id ) . '_install_btn" onclick="document.getElementById(\'' . esc_attr( $overlay_id ) . '_a2hs\').style.display=\'flex\'" style="background:linear-gradient(135deg,#0f766e,#0d9488);color:#fff;border:none;font-size:11px;font-weight:800;padding:6px 12px;border-radius:999px;cursor:pointer;">📲 ติดตั้งแอพลงหน้าจอ</button>';
			$html .= '</div>';
			$html .= '<div id="' . esc_attr( $overlay_id ) . '_framewrap" style="flex:1 1 auto!important;width:100%!important;height:calc(100dvh - 46px)!important;position:relative!important;overflow:hidden!important;">';
			$html .= '<iframe src="' . esc_url( $src ) . '" title="Iris Clinic Shop &amp; App" allow="camera; clipboard-write; web-share" style="width:100%!important;height:100%!important;border:0!important;display:block!important;background:#ffffff!important;"></iframe>';
			$html .= '</div>';
			$html .= '<div id="' . esc_attr( $overlay_id ) . '_a2hs" onclick="if(event.target===this)this.style.display=\'none\'" style="display:none;position:fixed;inset:0;z-index:2147483647;background:rgba(15,23,42,0.68);backdrop-filter:blur(4px);align-items:center;justify-content:center;padding:16px;">';
			$html .= '<div style="background:#fff;width:100%;max-width:340px;border-radius:24px;padding:22px;text-align:center;box-shadow:0 24px 60px rgba(0,0,0,0.35);">';
			$html .= '<img src="' . esc_url( $apple_icon ) . '" alt="Iris Clinic" style="width:76px;height:76px;border-radius:18px;box-shadow:0 10px 24px rgba(15,118,110,0.3);margin:0 auto 12px;display:block;" />';
			$html .= '<h3 style="margin:0 0 6px;font-size:16px;font-weight:900;color:#0f172a;">ติดตั้งแอพ Iris Clinic ไว้หน้าจอ</h3>';
			$html .= '<p style="margin:0 0 14px;font-size:12px;color:#475569;line-height:1.55;">เปิดร้านค้า จองคิว และเช็คสิทธิ์ VIP ได้ง่ายๆ จากหน้าจอมือถือเหมือนแอพแท้</p>';
			$html .= '<div style="background:#f0fdfa;border:1px solid #99f6e4;border-radius:14px;padding:12px;text-align:left;font-size:12px;color:#0f766e;line-height:1.65;margin-bottom:14px;"><div><strong>📱 iPhone (Safari):</strong> แตะปุ่มแชร์ <strong>⎋</strong> ด้านล่าง → เลือก <strong>&quot;เพิ่มไปยังหน้าจอโฮม&quot;</strong></div><div style="margin-top:6px;"><strong>🤖 Android (Chrome):</strong> แตะเมนู <strong>⋮</strong> มุมขวาบน → เลือก <strong>&quot;ติดตั้งแอป&quot;</strong></div></div>';
			$html .= '<button type="button" onclick="document.getElementById(\'' . esc_attr( $overlay_id ) . '_a2hs\').style.display=\'none\'" style="width:100%;padding:11px;border-radius:14px;border:none;background:#0f766e;color:#fff;font-size:13px;font-weight:800;cursor:pointer;">เข้าใจแล้ว</button>';
			$html .= '</div></div></div>';
			$html .= '<script>(function(){var el=document.getElementById("' . esc_js( $overlay_id ) . '");if(el&&el.parentNode!==document.body){document.body.appendChild(el);}var isStandalone=window.matchMedia("(display-mode: standalone)").matches||window.navigator.standalone;if(isStandalone){var btn=document.getElementById("' . esc_js( $overlay_id ) . '_install_btn");if(btn)btn.style.display="none";}})();</script>';
			return $html;
		}

		// โหมดฝังในหน้าปกติ + ปุ่มขยายเต็มจอสำหรับมือถือ
		$uid = 'iris_shell_' . wp_rand( 1000, 9999 );
		return sprintf(
			'<div id="%1$s" class="iris-clinic-app-shell" style="position:relative;width:100%%;max-width:%2$s;margin:0 auto;border-radius:20px;overflow:hidden;box-shadow:0 14px 36px rgba(15,23,42,0.12);border:1px solid #e2e8f0;background:#ffffff;">
				<button type="button" onclick="(function(){var el=document.getElementById(\'%1$s\');if(!el)return;if(el.dataset.full===\'1\'){el.dataset.full=\'0\';el.style.position=\'relative\';el.style.inset=\'\';el.style.width=\'100%%\';el.style.maxWidth=\'%2$s\';el.style.height=\'\';el.style.zIndex=\'\';el.style.borderRadius=\'20px\';document.body.style.overflow=\'\';}else{el.dataset.full=\'1\';el.style.position=\'fixed\';el.style.inset=\'0\';el.style.width=\'100vw\';el.style.maxWidth=\'100vw\';el.style.height=\'100dvh\';el.style.zIndex=\'2147483645\';el.style.borderRadius=\'0\';document.body.style.overflow=\'hidden\';}})()" style="position:absolute;top:10px;right:10px;z-index:20;background:rgba(15,23,42,0.75);color:#fff;border:none;border-radius:999px;padding:6px 12px;font-size:11px;font-weight:700;cursor:pointer;font-family:-apple-system,sans-serif;">⛶ เต็มจอ</button>
				<iframe src="%3$s" title="Iris Clinic Shop & App" style="width:100%%;height:%4$s;min-height:640px;border:0;display:block;" allow="camera; clipboard-write; web-share" loading="lazy"></iframe>
			</div>',
			esc_attr( $uid ),
			esc_attr( $atts['max_width'] ),
			esc_url( $src ),
			esc_attr( $atts['height'] )
		);
	}

	public function render_floating_launcher() {
		if ( is_admin() ) {
			return;
		}
		$opts = $this->get_options();
		if ( '1' !== $opts['floating_button'] ) {
			return;
		}
		// ไม่แสดงปุ่มลอยซ้ำบนหน้าที่เปิดเป็น Fullscreen Template หรือหน้าที่มี Shortcode เต็มจอ
		if ( is_page() && self::TEMPLATE_SLUG === get_page_template_slug( get_queried_object_id() ) ) {
			return;
		}
		$src = $this->build_app_url( $opts['app_url'], $opts['default_page'] );
		?>
		<style>
			#iris-wp-fab {
				position: fixed;
				right: 16px;
				bottom: max(18px, env(safe-area-inset-bottom));
				z-index: 99990;
				background: linear-gradient(135deg, #0d9488, #059669);
				color: #ffffff;
				border: none;
				border-radius: 999px;
				padding: 12px 18px;
				font-size: 14px;
				font-weight: 800;
				box-shadow: 0 10px 25px rgba(13, 148, 136, 0.38);
				cursor: pointer;
				display: inline-flex;
				align-items: center;
				gap: 8px;
				font-family: -apple-system, BlinkMacSystemFont, sans-serif;
			}
			#iris-wp-drawer-backdrop {
				display: none;
				position: fixed;
				inset: 0;
				z-index: 2147483646;
				background: rgba(15, 23, 42, 0.65);
				backdrop-filter: blur(4px);
				align-items: center;
				justify-content: center;
				padding: 0;
			}
			#iris-wp-drawer-backdrop.open { display: flex; }
			#iris-wp-drawer-box {
				width: 100%;
				height: 100%;
				height: 100dvh;
				background: #ffffff;
				overflow: hidden;
				display: flex;
				flex-direction: column;
			}
			@media (min-width: 640px) {
				#iris-wp-drawer-backdrop { padding: 16px; }
				#iris-wp-drawer-box {
					max-width: 460px;
					height: 90vh;
					max-height: 860px;
					border-radius: 24px;
					box-shadow: 0 24px 60px rgba(0, 0, 0, 0.35);
				}
			}
			#iris-wp-drawer-bar {
				background: #0f766e;
				color: #ffffff;
				padding: max(10px, env(safe-area-inset-top)) 14px 10px 14px;
				display: flex;
				align-items: center;
				justify-content: space-between;
				font-family: -apple-system, BlinkMacSystemFont, sans-serif;
				font-size: 13px;
				font-weight: 800;
			}
			#iris-wp-drawer-close {
				background: rgba(255,255,255,0.22);
				color: #fff;
				border: none;
				border-radius: 999px;
				width: 30px;
				height: 30px;
				font-size: 15px;
				font-weight: 800;
				cursor: pointer;
			}
		</style>
		<button type="button" id="iris-wp-fab" aria-label="Open Iris Clinic App">
			<?php echo esc_html( $opts['floating_label'] ); ?>
		</button>
		<div id="iris-wp-drawer-backdrop" role="dialog" aria-modal="true">
			<div id="iris-wp-drawer-box">
				<div id="iris-wp-drawer-bar">
					<span>✨ Iris Clinic Online Shop & Booking</span>
					<button type="button" id="iris-wp-drawer-close" aria-label="Close">✕</button>
				</div>
				<iframe id="iris-wp-drawer-iframe" data-src="<?php echo esc_url( $src ); ?>" title="Iris Clinic App" style="width:100%;flex:1;border:0;display:block;" allow="camera; clipboard-write; web-share"></iframe>
			</div>
		</div>
		<script>
			(function() {
				var fab = document.getElementById('iris-wp-fab');
				var backdrop = document.getElementById('iris-wp-drawer-backdrop');
				var closeBtn = document.getElementById('iris-wp-drawer-close');
				var frame = document.getElementById('iris-wp-drawer-iframe');
				if (!fab || !backdrop) return;
				fab.addEventListener('click', function() {
					if (frame && !frame.getAttribute('src')) {
						frame.setAttribute('src', frame.getAttribute('data-src'));
					}
					backdrop.classList.add('open');
					document.body.style.overflow = 'hidden';
				});
				function closeDrawer() {
					backdrop.classList.remove('open');
					document.body.style.overflow = '';
				}
				if (closeBtn) closeBtn.addEventListener('click', closeDrawer);
				backdrop.addEventListener('click', function(e) { if (e.target === backdrop) closeDrawer(); });
			})();
		</script>
		<?php
	}

	public function render_admin_page() {
		if ( ! current_user_can( 'manage_options' ) ) {
			return;
		}
		$opts = $this->get_options();
		?>
		<div class="wrap" style="max-width: 880px;">
			<h1 style="display:flex;align-items:center;gap:8px;">
				<span class="dashicons dashicons-store" style="font-size:28px;color:#0d9488;"></span>
				Iris Clinic App & Shop v<?php echo esc_html( IRIS_CLINIC_WP_VERSION ); ?>
			</h1>
			<p style="color:#475569;">
				รองรับการเปิดเต็มจอทุกอุปกรณ์ (iPhone / Android / iPad / คอมพิวเตอร์) โดยไม่มีแถบเมนูบนและล่างของธีม WordPress มาบัง
			</p>

			<form method="post" action="options.php" style="background:#fff;padding:20px 24px;border:1px solid #cbd5e1;border-radius:12px;margin-top:16px;">
				<?php settings_fields( 'iris_clinic_app_wp_group' ); ?>
				<table class="form-table" role="presentation">
					<tr>
						<th scope="row">แก้ปัญหาเมนูธีมบังจอ (แนะนำ!)</th>
						<td>
							<label style="display:block;margin-bottom:8px;">
								<input type="checkbox" name="<?php echo esc_attr( self::OPTION_KEY ); ?>[fullscreen_mode]" value="1" <?php checked( $opts['fullscreen_mode'], '1' ); ?> />
								<strong>เปิดเต็มจอ 100% ทุกอุปกรณ์ (ซ่อนเมนูบน-ล่างของ WordPress อัตโนมัติ)</strong>
							</label>
							<label style="display:block;">
								<input type="checkbox" name="<?php echo esc_attr( self::OPTION_KEY ); ?>[show_back_button]" value="1" <?php checked( $opts['show_back_button'], '1' ); ?> />
								แสดงปุ่มเล็กๆ <code>← กลับหน้าเว็บ</code> มุมซ้ายบนในโหมดเต็มจอ
							</label>
						</td>
					</tr>
					<tr>
						<th scope="row"><label for="iris_default_page">หน้าเริ่มต้นเมื่อลูกค้าเปิด</label></th>
						<td>
							<select id="iris_default_page" name="<?php echo esc_attr( self::OPTION_KEY ); ?>[default_page]">
								<option value="shop" <?php selected( $opts['default_page'], 'shop' ); ?>>🛒 หน้าร้านค้าออนไลน์ (Shop)</option>
								<option value="home" <?php selected( $opts['default_page'], 'home' ); ?>>🏠 หน้าแรก / บัตรสมาชิก (Home)</option>
								<option value="booking" <?php selected( $opts['default_page'], 'booking' ); ?>>📅 หน้าจองคิวบริการ (Booking)</option>
								<option value="help" <?php selected( $opts['default_page'], 'help' ); ?>>❓ ศูนย์ช่วยเหลือ (Help Center)</option>
							</select>
						</td>
					</tr>
					<tr>
						<th scope="row"><label for="iris_render_mode">รูปแบบการแสดงผล</label></th>
						<td>
							<select id="iris_render_mode" name="<?php echo esc_attr( self::OPTION_KEY ); ?>[render_mode]">
								<option value="seamless" <?php selected( $opts['render_mode'], 'seamless' ); ?>>✨ Seamless App Embed (แนะนำ — เหมือน iris-clinic-app.web.app 100%, ไม่ตีกับธีม WP)</option>
								<option value="native" <?php selected( $opts['render_mode'], 'native' ); ?>>⚡ Native React Mount (ฝังโค้ด JS/CSS ตรงในหน้าเว็บ)</option>
							</select>
						</td>
					</tr>
					<tr>
						<th scope="row"><label for="iris_app_url">URL ของแอพ Iris Clinic</label></th>
						<td>
							<input id="iris_app_url" type="url" class="large-text code" name="<?php echo esc_attr( self::OPTION_KEY ); ?>[app_url]" value="<?php echo esc_attr( $opts['app_url'] ); ?>" />
						</td>
					</tr>
					<tr>
						<th scope="row">ปุ่มลอยเปิดร้านทุกหน้า (Floating Button)</th>
						<td>
							<label style="display:block;margin-bottom:8px;">
								<input type="checkbox" name="<?php echo esc_attr( self::OPTION_KEY ); ?>[floating_button]" value="1" <?php checked( $opts['floating_button'], '1' ); ?> />
								<strong>แสดงปุ่มลอยมุมขวาล่างทุกหน้าของเว็บไซต์</strong> (บนมือถือเปิดเต็มจอ 100% ไร้เมนูธีมบัง!)
							</label>
							ข้อความบนปุ่ม: <input type="text" class="regular-text" name="<?php echo esc_attr( self::OPTION_KEY ); ?>[floating_label]" value="<?php echo esc_attr( $opts['floating_label'] ); ?>" />
						</td>
					</tr>
					<tr>
						<th scope="row">ข้อมูลผู้ประกอบการ (DBD Registered &amp; PDPA)</th>
						<td>
							<p style="margin-top:0;"><label>ชื่อร้าน/ผู้ประกอบการ (ตามทะเบียนพาณิชย์):<br/><input type="text" class="regular-text" name="<?php echo esc_attr( self::OPTION_KEY ); ?>[legal_brand_name]" value="<?php echo esc_attr( $opts['legal_brand_name'] ); ?>" /></label></p>
							<p><label>ที่อยู่สถานประกอบการ:<br/><input type="text" class="large-text" name="<?php echo esc_attr( self::OPTION_KEY ); ?>[legal_address]" value="<?php echo esc_attr( $opts['legal_address'] ); ?>" /></label></p>
							<p style="display:flex;flex-wrap:wrap;gap:10px;">
								<label>เบอร์โทร:<br/><input type="text" style="width:160px;" name="<?php echo esc_attr( self::OPTION_KEY ); ?>[legal_phone]" value="<?php echo esc_attr( $opts['legal_phone'] ); ?>" /></label>
								<label>อีเมล / DPO:<br/><input type="email" style="width:220px;" name="<?php echo esc_attr( self::OPTION_KEY ); ?>[legal_email]" value="<?php echo esc_attr( $opts['legal_email'] ); ?>" /></label>
								<label>LINE OA:<br/><input type="text" style="width:150px;" name="<?php echo esc_attr( self::OPTION_KEY ); ?>[legal_line_id]" value="<?php echo esc_attr( $opts['legal_line_id'] ); ?>" /></label>
							</p>
							<p style="display:flex;flex-wrap:wrap;gap:10px;">
								<label>เวลาทำการ:<br/><input type="text" style="width:260px;" name="<?php echo esc_attr( self::OPTION_KEY ); ?>[business_hours]" value="<?php echo esc_attr( $opts['business_hours'] ); ?>" /></label>
								<label>เลขทะเบียนพาณิชย์ / Tax ID (ถ้ามี):<br/><input type="text" style="width:240px;" name="<?php echo esc_attr( self::OPTION_KEY ); ?>[dbd_reg_no]" value="<?php echo esc_attr( $opts['dbd_reg_no'] ); ?>" placeholder="ใส่เมื่อได้รับเลขทะเบียนพาณิชย์" /></label>
							</p>
							<p>
								<label><strong>โค้ดเครื่องหมาย DBD Registered (Trustmark HTML):</strong><br/>
								<textarea rows="3" class="large-text code" name="<?php echo esc_attr( self::OPTION_KEY ); ?>[dbd_badge_html]" placeholder="วางโค้ด HTML เครื่องหมาย DBD Registered ที่ได้รับจากกรมพัฒนาธุรกิจการค้า (จะแสดงบนแถบซ้ายและท้ายเว็บเดสก์ท็อปอัตโนมัติ)"><?php echo esc_textarea( $opts['dbd_badge_html'] ); ?></textarea></label>
							</p>
							<p>
								<label>
									<input type="checkbox" name="<?php echo esc_attr( self::OPTION_KEY ); ?>[pdpa_cookie_banner]" value="1" <?php checked( $opts['pdpa_cookie_banner'], '1' ); ?> />
									<strong>เปิดแถบขอความยินยอมคุกกี้ตามกฎหมาย PDPA (พ.ร.บ. คุ้มครองข้อมูลส่วนบุคคล พ.ศ. 2562)</strong>
								</label>
							</p>
						</td>
					</tr>
				</table>
				<?php submit_button( 'บันทึกการตั้งค่า Iris Clinic App' ); ?>
			</form>

			<?php
			$legal_ids  = get_option( Iris_Clinic_Legal_Pages::LEGAL_OPTION_KEY, array() );
			$legal_defs = Iris_Clinic_Legal_Pages::get_definitions( $opts );
			if ( isset( $_GET['legal_created'] ) || isset( $_GET['legal_updated'] ) ) :
				?>
				<div class="notice notice-success is-dismissible" style="margin:16px 0 0;">
					<p><strong>⚖️ ดำเนินการหน้ากฎหมายเรียบร้อยแล้ว!</strong> สร้างใหม่ <?php echo absint( $_GET['legal_created'] ?? 0 ); ?> หน้า • อัปเดตเนื้อหา <?php echo absint( $_GET['legal_updated'] ?? 0 ); ?> หน้า</p>
				</div>
			<?php endif; ?>

			<div style="background:#ffffff;border:1px solid #cbd5e1;border-radius:12px;padding:20px 24px;margin-top:20px;">
				<h2 style="margin-top:0;color:#0f172a;">⚖️ หน้าเอกสารกฎหมายที่เกี่ยวข้อง (ติดตั้งให้อัตโนมัติครบ 5 หน้า)</h2>
				<p style="color:#475569;margin-top:4px;">
					ปลั๊กอินจะสร้างหน้ากฎหมายภาษาไทยครบทั้ง 5 หน้าอัตโนมัติ (PDPA, เงื่อนไขบริการ, การจัดส่ง/คืนสินค้า, นโยบายคุกกี้ และคำชี้แจงผลิตภัณฑ์) และสามารถวาง Shortcode <code>[iris_legal_links]</code> เพื่อแสดงแถบลิงก์รวมท้ายเว็บได้ทันที
				</p>

				<table class="widefat striped" style="margin:12px 0 16px;border-radius:8px;overflow:hidden;">
					<thead>
						<tr>
							<th>ชื่อหน้าเอกสารกฎหมาย</th>
							<th style="width:130px;">สถานะ</th>
							<th style="width:190px;">จัดการ</th>
						</tr>
					</thead>
					<tbody>
						<?php foreach ( $legal_defs as $k => $def ) :
							$pid = ! empty( $legal_ids[ $k ] ) ? absint( $legal_ids[ $k ] ) : 0;
							$ok  = $pid && 'publish' === get_post_status( $pid );
							?>
							<tr>
								<td><strong><?php echo esc_html( $def['title'] ); ?></strong><br/><code style="font-size:11px;">/<?php echo esc_html( $def['slug'] ); ?>/</code></td>
								<td>
									<?php if ( $ok ) : ?>
										<span style="color:#047857;font-weight:700;">✔ เผยแพร่แล้ว</span>
									<?php else : ?>
										<span style="color:#d97706;font-weight:700;">ยังไม่ได้สร้าง</span>
									<?php endif; ?>
								</td>
								<td>
									<?php if ( $ok ) : ?>
										<a class="button button-small" href="<?php echo esc_url( get_permalink( $pid ) ); ?>" target="_blank">เปิดดูหน้า</a>
										<a class="button button-small" href="<?php echo esc_url( get_edit_post_link( $pid ) ); ?>">แก้ไข</a>
									<?php else : ?>
										<span style="color:#94a3b8;font-size:12px;">กดปุ่มสร้างด้านล่าง</span>
									<?php endif; ?>
								</td>
							</tr>
						<?php endforeach; ?>
					</tbody>
				</table>

				<form method="post" action="<?php echo esc_url( admin_url( 'admin-post.php' ) ); ?>" style="display:flex;flex-wrap:wrap;align-items:center;gap:12px;">
					<input type="hidden" name="action" value="iris_install_legal_pages" />
					<?php wp_nonce_field( 'iris_legal_pages_action', 'iris_legal_nonce' ); ?>
					<button type="submit" class="button button-primary">⚖️ สร้างหน้ากฎหมายที่ยังไม่มี (อัตโนมัติ)</button>
					<button type="submit" name="overwrite_legal" value="1" class="button" onclick="return confirm('ต้องการอัปเดตเนื้อหาหน้ากฎหมายทั้ง 5 หน้าใหม่ตามข้อมูลร้านด้านบนใช่หรือไม่?');">🔄 รีสร้าง/อัปเดตเนื้อหาทั้ง 5 หน้าตามข้อมูลร้านล่าสุด</button>
				</form>
			</div>

			<div style="background:#f0fdfa;border:1px solid #99f6e4;border-radius:12px;padding:18px 22px;margin-top:20px;">
				<h2 style="margin-top:0;color:#0f766e;">📌 2 วิธีเปิดเต็มจอไร้เมนูธีมบน WordPress</h2>
				<ol style="line-height:1.9;font-size:13px;">
					<li><strong>วิธีที่ 1 (ง่ายที่สุด):</strong> วาง Shortcode <code>[iris_clinic_app]</code> หรือ <code>[iris_shop]</code> บนหน้าใดก็ได้ แล้วติ๊กเปิด <strong>"เปิดเต็มจอ 100% ทุกอุปกรณ์"</strong> ด้านบน (หรือเขียน <code>[iris_clinic_app fullscreen="1"]</code>)</li>
					<li><strong>วิธีที่ 2 (สะอาดสุดๆ ไม่โหลดเมนูธีมเลย):</strong> สร้างหน้าใหม่ใน WordPress → ด้านขวาตรง <strong>Template</strong> เลือก <strong>"Iris Clinic App — เต็มจอ (ไม่มีเมนูธีมมาบัง)"</strong> แล้วกด Publish (ไม่ต้องวาง Shortcode ก็ได้!)</li>
					<li><strong>ถ้าอยากฝังไว้ในบทความแบบมีกรอบ + ปุ่มขยายเต็มจอ:</strong> ใช้ <code>[iris_clinic_app fullscreen="0"]</code></li>
				</ol>
			</div>
		</div>
		<?php
	}
}

new Iris_Clinic_App_WP();

register_activation_hook( __FILE__, array( 'Iris_Clinic_Legal_Pages', 'install_pages' ) );
