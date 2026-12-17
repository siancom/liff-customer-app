<?php
/**
 * Plugin Name: Iris Clinic App & Shop (Official)
 * Plugin URI:  https://iris-clinic-app.web.app/
 * Description: ยกหน้าร้านค้าและระบบทั้งหมดของ Iris Clinic (https://iris-clinic-app.web.app/) มาใช้งานบน WordPress รองรับทุกอุปกรณ์แบบเต็มจอไร้เมนูธีมมาบัง (Fullscreen Template + Overlay Mode), สมาชิก VIP, คูปองส่งฟรี COD, จองคิว, แบ่งจ่ายตรงกับร้าน และปุ่มลอยเปิดร้านทุกหน้า
 * Version:     1.1.1
 * Author:      Iris Clinic
 * Text Domain: iris-clinic-app
 * Requires at least: 5.8
 * Requires PHP: 7.4
 */

if ( ! defined( 'ABSPATH' ) ) {
	exit;
}

define( 'IRIS_CLINIC_WP_VERSION', '1.1.1' );
define( 'IRIS_CLINIC_WP_URL', plugin_dir_url( __FILE__ ) );
define( 'IRIS_CLINIC_WP_DIR', plugin_dir_path( __FILE__ ) );

class Iris_Clinic_App_WP {

	const OPTION_KEY    = 'iris_clinic_app_wp_settings';
	const TEMPLATE_SLUG = 'iris-clinic-fullscreen.php';

	public function __construct() {
		add_action( 'admin_menu', array( $this, 'register_admin_menu' ) );
		add_action( 'admin_init', array( $this, 'register_settings' ) );
		add_action( 'wp_enqueue_scripts', array( $this, 'register_assets' ) );
		add_action( 'wp_footer', array( $this, 'render_floating_launcher' ) );
		add_shortcode( 'iris_clinic_app', array( $this, 'render_shortcode' ) );
		add_shortcode( 'iris_shop', array( $this, 'render_shortcode' ) );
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
			'fullscreen_mode'  => '1', // เปิดเต็มจอไร้เมนูธีมมาบังเป็นค่าเริ่มต้น!
			'show_back_button' => '1',
			'container_height' => '82dvh',
			'max_width'        => '100%',
			'floating_button'  => '1',
			'floating_label'   => '🛒 ร้านค้า / จองคิว Iris',
		);
	}

	public function get_options() {
		$saved = get_option( self::OPTION_KEY, array() );
		if ( ! is_array( $saved ) ) {
			$saved = array();
		}
		return wp_parse_args( $saved, self::get_defaults() );
	}

	public function register_fullscreen_template( $templates ) {
		$templates[ self::TEMPLATE_SLUG ] = 'Iris Clinic App — เต็มจอ (ไม่มีเมนูธีมมาบัง)';
		return $templates;
	}

	public function load_fullscreen_template( $template ) {
		if ( is_page() ) {
			$chosen = get_page_template_slug( get_queried_object_id() );
			if ( self::TEMPLATE_SLUG === $chosen ) {
				$file = IRIS_CLINIC_WP_DIR . 'templates/fullscreen-app.php';
				if ( file_exists( $file ) ) {
					return $file;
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
			'floating_button'  => ! empty( $input['floating_button'] ) ? '1' : '0',
			'floating_label'   => sanitize_text_field( $input['floating_label'] ?? $defaults['floating_label'] ),
		);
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

		// โหมดเต็มจออัตโนมัติ (ย้ายกรอบไปติด document.body โดยตรง กันธีม WordPress ที่ใช้ transform/padding ดึงขอบเบี้ยว!)
		if ( '1' === (string) $atts['fullscreen'] || 'true' === strtolower( (string) $atts['fullscreen'] ) ) {
			$overlay_id = 'iris_fs_' . wp_rand( 1000, 9999 );
			$back_html = '';
			if ( '1' === (string) $atts['back_btn'] ) {
				$back_html = sprintf(
					'<a href="%s" style="position:fixed;top:max(10px,env(safe-area-inset-top));left:10px;z-index:2147483647;background:rgba(15,23,42,0.78);color:#fff;text-decoration:none;font-family:-apple-system,BlinkMacSystemFont,sans-serif;font-size:12px;font-weight:700;padding:6px 12px;border-radius:999px;backdrop-filter:blur(6px);box-shadow:0 4px 12px rgba(0,0,0,0.22);">← กลับหน้าเว็บ</a>',
					esc_url( home_url( '/' ) )
				);
			}
			return sprintf(
				'<style>html,body{margin:0 !important;padding:0 !important;overflow:hidden !important;}</style>
				<div id="%1$s" class="iris-clinic-fullscreen-overlay" style="position:fixed;top:0;left:0;right:0;bottom:0;width:100%%;height:100%%;height:100dvh;z-index:2147483640;background:#f8fafc;margin:0;padding:0;box-sizing:border-box;">
					%2$s
					<iframe src="%3$s" title="Iris Clinic Shop & App" style="width:100%%;height:100%%;border:0;display:block;background:#ffffff;margin:0;padding:0;" allow="camera; clipboard-write; web-share"></iframe>
				</div>
				<script>(function(){var el=document.getElementById("%1$s");if(el&&el.parentNode!==document.body){document.body.appendChild(el);}})();</script>',
				esc_attr( $overlay_id ),
				$back_html,
				esc_url( $src )
			);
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
				</table>
				<?php submit_button( 'บันทึกการตั้งค่า Iris Clinic App' ); ?>
			</form>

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
