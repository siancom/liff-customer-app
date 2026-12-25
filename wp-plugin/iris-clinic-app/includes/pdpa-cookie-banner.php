<?php
/**
 * Iris Clinic App — Thai PDPA Cookie Consent Banner & Preferences Modal
 * เป็นไปตาม พ.ร.บ. คุ้มครองข้อมูลส่วนบุคคล พ.ศ. 2562 (PDPA)
 */

if ( ! defined( 'ABSPATH' ) ) {
	exit;
}

class Iris_Clinic_PDPA_Cookie_Banner {

	public static function render( $opts = array() ) {
		if ( empty( $opts ) ) {
			$opts = get_option( Iris_Clinic_App_WP::OPTION_KEY, array() );
			$opts = wp_parse_args( is_array( $opts ) ? $opts : array(), Iris_Clinic_App_WP::get_defaults() );
		}
		if ( isset( $opts['pdpa_cookie_banner'] ) && '0' === (string) $opts['pdpa_cookie_banner'] ) {
			return;
		}

		$brand      = ! empty( $opts['legal_brand_name'] ) ? $opts['legal_brand_name'] : 'ศูนย์ความงามไอริสเกาะสมุย';
		$legal_ids  = get_option( Iris_Clinic_Legal_Pages::LEGAL_OPTION_KEY, array() );
		$privacy_id = ! empty( $legal_ids['privacy'] ) ? absint( $legal_ids['privacy'] ) : 0;
		$cookie_id  = ! empty( $legal_ids['cookies'] ) ? absint( $legal_ids['cookies'] ) : 0;
		$privacy_url = ( $privacy_id && 'publish' === get_post_status( $privacy_id ) ) ? get_permalink( $privacy_id ) : home_url( '/privacy-policy-iris/' );
		$cookie_url  = ( $cookie_id && 'publish' === get_post_status( $cookie_id ) ) ? get_permalink( $cookie_id ) : home_url( '/cookie-policy-iris/' );
		?>
		<style>
			#iris-pdpa-banner{position:fixed;left:16px;right:16px;bottom:16px;max-width:980px;margin:0 auto;z-index:2147483646;background:linear-gradient(135deg,#090e2c 0%,#132056 100%);color:#f8fafc;border:1px solid rgba(251,191,36,0.45);border-radius:20px;padding:16px 20px;box-shadow:0 20px 50px rgba(2,6,23,0.45);font-family:-apple-system,BlinkMacSystemFont,'Prompt','Sarabun',sans-serif;display:none;gap:16px;align-items:center;justify-content:space-between;flex-wrap:wrap;}
			#iris-pdpa-banner a{color:#fcd34d;text-decoration:underline;font-weight:700;}
			.iris-pdpa-actions{display:flex;flex-wrap:wrap;gap:8px;align-items:center;}
			.iris-pdpa-btn{border:none;border-radius:12px;padding:9px 15px;font-size:12px;font-weight:800;cursor:pointer;font-family:inherit;transition:opacity .15s;}
			.iris-pdpa-btn:hover{opacity:.92;}
			.iris-pdpa-accept{background:linear-gradient(135deg,#f59e0b,#fbbf24);color:#090e2c;}
			.iris-pdpa-reject{background:rgba(255,255,255,0.12);color:#e2e8f0;border:1px solid rgba(255,255,255,0.2);}
			.iris-pdpa-pref{background:transparent;color:#fcd34d;border:1px solid rgba(252,211,77,0.45);}
			#iris-pdpa-modal{position:fixed;inset:0;z-index:2147483647;background:rgba(2,6,23,0.7);backdrop-filter:blur(4px);display:none;align-items:center;justify-content:center;padding:16px;font-family:-apple-system,BlinkMacSystemFont,'Prompt','Sarabun',sans-serif;}
			.iris-pdpa-card{background:#ffffff;color:#0f172a;width:100%;max-width:520px;border-radius:24px;overflow:hidden;box-shadow:0 24px 60px rgba(0,0,0,0.35);}
			.iris-pdpa-card-hdr{background:#090e2c;color:#fff;padding:16px 20px;display:flex;align-items:center;justify-content:space-between;}
			.iris-pdpa-row{border:1px solid #e2e8f0;border-radius:14px;padding:12px 14px;margin-bottom:10px;display:flex;align-items:flex-start;justify-content:space-between;gap:12px;}
		</style>

		<div id="iris-pdpa-banner" role="dialog" aria-label="การตั้งค่าคุกกี้ตามกฎหมาย PDPA">
			<div style="flex:1 1 320px;font-size:12.5px;line-height:1.6;">
				<div style="font-weight:900;color:#fcd34d;margin-bottom:3px;">🍪 เว็บไซต์ <?php echo esc_html( $brand ); ?> ใช้คุกกี้ตาม พ.ร.บ. คุ้มครองข้อมูลส่วนบุคคล (PDPA)</div>
				<div>เราใช้คุกกี้ที่จำเป็นต่อการทำงานของระบบร้านค้า ตะกร้าสินค้า และการเข้าสู่ระบบ รวมถึงคุกกี้วิเคราะห์เพื่อพัฒนาบริการ ท่านสามารถศึกษาเพิ่มเติมได้ที่ <a href="<?php echo esc_url( $privacy_url ); ?>" target="_blank" rel="noopener">นโยบายความเป็นส่วนตัว</a> และ <a href="<?php echo esc_url( $cookie_url ); ?>" target="_blank" rel="noopener">นโยบายคุกกี้</a></div>
			</div>
			<div class="iris-pdpa-actions">
				<button type="button" class="iris-pdpa-btn iris-pdpa-pref" onclick="window.irisOpenCookieSettings()">ตั้งค่าคุกกี้</button>
				<button type="button" class="iris-pdpa-btn iris-pdpa-reject" onclick="window.irisSaveCookieConsent(false,false)">ปฏิเสธคุกกี้ที่ไม่จำเป็น</button>
				<button type="button" class="iris-pdpa-btn iris-pdpa-accept" onclick="window.irisSaveCookieConsent(true,true)">✓ ยอมรับทั้งหมด</button>
			</div>
		</div>

		<div id="iris-pdpa-modal" onclick="if(event.target===this)this.style.display='none'">
			<div class="iris-pdpa-card">
				<div class="iris-pdpa-card-hdr">
					<strong style="font-size:15px;">🍪 การตั้งค่าความยินยอมคุกกี้ (PDPA)</strong>
					<button type="button" onclick="document.getElementById('iris-pdpa-modal').style.display='none'" style="background:rgba(255,255,255,0.15);color:#fff;border:none;width:30px;height:30px;border-radius:999px;cursor:pointer;font-weight:900;">×</button>
				</div>
				<div style="padding:18px 20px;font-size:12.5px;line-height:1.6;">
					<p style="margin:0 0 12px;color:#475569;">ท่านสามารถเลือกอนุญาตหรือปฏิเสธคุกกี้แต่ละประเภทได้ตลอดเวลาตาม พ.ร.บ. คุ้มครองข้อมูลส่วนบุคคล พ.ศ. 2562</p>
					<div class="iris-pdpa-row" style="background:#f8fafc;">
						<div>
							<strong style="color:#0f172a;">1. คุกกี้ที่จำเป็นอย่างยิ่ง (Strictly Necessary)</strong>
							<div style="font-size:11.5px;color:#64748b;">จำเป็นสำหรับตะกร้าสินค้า การยืนยันตัวตน และความปลอดภัยของระบบ (เปิดใช้งานเสมอ)</div>
						</div>
						<span style="font-size:11px;font-weight:800;color:#059669;white-space:nowrap;">เปิดเสมอ</span>
					</div>
					<div class="iris-pdpa-row">
						<div>
							<strong style="color:#0f172a;">2. คุกกี้เพื่อการวิเคราะห์และปรับปรุงบริการ (Analytics)</strong>
							<div style="font-size:11.5px;color:#64748b;">ช่วยให้เราเข้าใจพฤติกรรมการใช้งานเพื่อพัฒนาประสบการณ์ร้านค้าให้ดียิ่งขึ้น</div>
						</div>
						<input id="iris_ck_analytics" type="checkbox" checked style="width:18px;height:18px;accent-color:#0f766e;cursor:pointer;" />
					</div>
					<div class="iris-pdpa-row">
						<div>
							<strong style="color:#0f172a;">3. คุกกี้เพื่อการตลาดและโปรโมชัน (Marketing)</strong>
							<div style="font-size:11.5px;color:#64748b;">ใช้แนะนำคูปองส่วนลดและสิทธิพิเศษที่ตรงกับความสนใจของท่าน</div>
						</div>
						<input id="iris_ck_marketing" type="checkbox" checked style="width:18px;height:18px;accent-color:#0f766e;cursor:pointer;" />
					</div>
					<div style="display:flex;gap:8px;justify-content:flex-end;margin-top:16px;">
						<button type="button" class="iris-pdpa-btn" style="background:#e2e8f0;color:#334155;" onclick="window.irisSaveCookieConsent(false,false)">ปฏิเสธทั้งหมด</button>
						<button type="button" class="iris-pdpa-btn" style="background:#0f766e;color:#fff;" onclick="window.irisSaveCookieConsent(document.getElementById('iris_ck_analytics').checked,document.getElementById('iris_ck_marketing').checked)">บันทึกการตั้งค่า</button>
					</div>
				</div>
			</div>
		</div>

		<script>
		(function(){
			var KEY = 'iris_pdpa_consent_v2';
			window.irisSaveCookieConsent = function(analytics, marketing){
				var payload = { necessary: true, analytics: !!analytics, marketing: !!marketing, updatedAt: new Date().toISOString() };
				try { localStorage.setItem(KEY, JSON.stringify(payload)); } catch(e){}
				var b = document.getElementById('iris-pdpa-banner');
				var m = document.getElementById('iris-pdpa-modal');
				if (b) b.style.display = 'none';
				if (m) m.style.display = 'none';
			};
			window.irisOpenCookieSettings = function(){
				try {
					var saved = JSON.parse(localStorage.getItem(KEY) || 'null');
					if (saved) {
						var a = document.getElementById('iris_ck_analytics');
						var mk = document.getElementById('iris_ck_marketing');
						if (a) a.checked = !!saved.analytics;
						if (mk) mk.checked = !!saved.marketing;
					}
				} catch(e){}
				var m = document.getElementById('iris-pdpa-modal');
				if (m) m.style.display = 'flex';
			};
			try {
				if (!localStorage.getItem(KEY)) {
					var b = document.getElementById('iris-pdpa-banner');
					if (b) b.style.display = 'flex';
				}
			} catch(e){}
		})();
		</script>
		<?php
	}
}

