<?php
/**
 * Iris Clinic App — Auto-Install Legal & PDPA Pages Generator
 * สร้างหน้าเอกสารกฎหมายภาษาไทยครบ 5 หน้าอัตโนมัติ (PDPA, Terms, Shipping/Refund, Cookies, Medical Disclaimer)
 */

if ( ! defined( 'ABSPATH' ) ) {
	exit;
}

class Iris_Clinic_Legal_Pages {

	const LEGAL_OPTION_KEY = 'iris_clinic_legal_page_ids';

	/**
	 * รายการหน้ากฎหมายทั้ง 5 หน้าที่จะสร้างอัตโนมัติ
	 */
	public static function get_definitions( $info = array() ) {
		$brand   = ! empty( $info['legal_brand_name'] ) ? $info['legal_brand_name'] : 'ศูนย์ความงามไอริส (Iris Clinic)';
		$address = ! empty( $info['legal_address'] ) ? $info['legal_address'] : 'เกาะสมุย จ.สุราษฎร์ธานี 84320';
		$phone   = ! empty( $info['legal_phone'] ) ? $info['legal_phone'] : '081-509-3284';
		$email   = ! empty( $info['legal_email'] ) ? $info['legal_email'] : get_option( 'admin_email' );
		$line_id = ! empty( $info['legal_line_id'] ) ? $info['legal_line_id'] : '@irisclinic';
		$site    = home_url( '/' );
		$updated = wp_date( 'j F Y' );

		$contact_box = sprintf(
			'<div style="background:#f0fdfa;border:1px solid #99f6e4;border-radius:14px;padding:16px 20px;margin-top:20px;">
				<h3 style="margin-top:0;color:#0f766e;">ช่องทางการติดต่อและเจ้าหน้าที่คุ้มครองข้อมูลส่วนบุคคล (DPO)</h3>
				<p style="margin:4px 0;"><strong>ผู้ให้บริการ:</strong> %s</p>
				<p style="margin:4px 0;"><strong>สถานที่ติดต่อ:</strong> %s</p>
				<p style="margin:4px 0;"><strong>โทรศัพท์:</strong> %s &nbsp;|&nbsp; <strong>LINE Official:</strong> %s</p>
				<p style="margin:4px 0;"><strong>อีเมล:</strong> %s &nbsp;|&nbsp; <strong>เว็บไซต์:</strong> %s</p>
			</div>',
			esc_html( $brand ),
			esc_html( $address ),
			esc_html( $phone ),
			esc_html( $line_id ),
			esc_html( $email ),
			esc_html( $site )
		);

		return array(
			'privacy' => array(
				'slug'    => 'privacy-policy-iris',
				'title'   => 'นโยบายความเป็นส่วนตัว (Privacy Policy — PDPA)',
				'content' => '<div class="iris-legal-doc" style="max-width:820px;margin:0 auto;line-height:1.8;color:#1e293b;">
					<p style="color:#64748b;font-size:13px;">ปรับปรุงล่าสุด: ' . esc_html( $updated ) . '</p>
					<p><strong>' . esc_html( $brand ) . '</strong> ("บริษัท" หรือ "คลินิก") ให้ความสำคัญอย่างยิ่งต่อการคุ้มครองข้อมูลส่วนบุคคลของลูกค้าและผู้ใช้งานเว็บไซต์ <strong>' . esc_html( $site ) . '</strong> รวมถึงระบบร้านค้าออนไลน์และระบบจองคิว เพื่อให้เป็นไปตาม <strong>พระราชบัญญัติคุ้มครองข้อมูลส่วนบุคคล พ.ศ. 2562 (PDPA)</strong> จึงจัดทำนโยบายฉบับนี้ขึ้นเพื่อชี้แจงรายละเอียดการเก็บรวบรวม ใช้ และเปิดเผยข้อมูลส่วนบุคคลของท่าน</p>

					<h3>1. ข้อมูลส่วนบุคคลที่เราเก็บรวบรวม</h3>
					<ul>
						<li><strong>ข้อมูลระบุตัวตนและข้อมูลติดต่อ:</strong> ชื่อ-นามสกุล, ชื่อเล่น, หมายเลขโทรศัพท์ (รวมถึงการยืนยันตัวตนผ่าน SMS OTP), อีเมล, บัญชี LINE (LINE User ID / ชื่อแสดงผล) และที่อยู่สำหรับจัดส่งสินค้า</li>
						<li><strong>ข้อมูลการเป็นสมาชิกและธุรกรรม:</strong> เลขบัตรสมาชิก VIP, ยอดสะสมสุทธิ, แต้มสะสม, ประวัติการสั่งซื้อสินค้า, หลักฐานการโอนเงิน (สลิป), ข้อมูลการแบ่งจ่ายตรงกับร้าน (ถ้ามี) และประวัติการใช้คอร์ส/การจองคิวบริการ</li>
						<li><strong>ข้อมูลด้านการดูแลผิว (กรณีท่านยินยอมใช้งาน):</strong> ข้อมูลสภาพผิว ประวัติการแพ้ หรือภาพถ่ายสำหรับการประเมินสภาพผิวเบื้องต้น (AI Skin Check) และการให้บริการทรีทเม้นท์</li>
						<li><strong>ข้อมูลทางเทคนิค:</strong> คุกกี้ (Cookies), ข้อมูลการจัดเก็บในเบราว์เซอร์ (Local Storage) เพื่อจดจำตะกร้าสินค้าและการเข้าสู่ระบบ</li>
					</ul>

					<h3>2. วัตถุประสงค์และฐานกฎหมายในการประมวลผลข้อมูล</h3>
					<ul>
						<li><strong>เพื่อปฏิบัติตามสัญญา (Contract):</strong> ดำเนินการสั่งซื้อสินค้า จัดส่งพัสดุ เก็บเงินปลายทาง (COD) ยืนยันนัดหมายจองคิว ดูแลคอร์สคงเหลือ และคำนวณสิทธิ์ส่วนลดสมาชิก VIP</li>
						<li><strong>เพื่อปฏิบัติตามกฎหมาย (Legal Obligation):</strong> การออกใบเสร็จรับเงิน เอกสารทางบัญชี/ภาษี และการปฏิบัติตามกฎหมายสถานพยาบาลหรือกฎหมายที่เกี่ยวข้อง</li>
						<li><strong>โดยได้รับความยินยอมจากท่าน (Consent):</strong> การแจ้งเตือนโปรโมชัน คูปองส่วนลด สิทธิพิเศษสมาชิก หรือการใช้ฟีเจอร์วิเคราะห์ผิวเบื้องต้น</li>
						<li><strong>เพื่อประโยชน์โดยชอบด้วยกฎหมาย (Legitimate Interest):</strong> การป้องกันการทุจริต การยืนยันตัวตนผ่าน SMS OTP และการปรับปรุงคุณภาพบริการ</li>
					</ul>

					<h3>3. การเปิดเผยข้อมูลส่วนบุคคลแก่บุคคลภายนอก</h3>
					<p>คลินิกไม่มีนโยบายจำหน่ายข้อมูลส่วนบุคคลของท่านให้แก่บุคคลภายนอก เว้นแต่จำเป็นต้องเปิดเผยให้แก่ผู้ให้บริการที่เกี่ยวข้องเท่าที่จำเป็น ได้แก่:</p>
					<ul>
						<li>ผู้ให้บริการระบบขนส่งพัสดุและเก็บเงินปลายทาง (เช่น iShip, Flash Express, J&amp;T Express, KEX, ไปรษณีย์ไทย) เพื่อจัดส่งสินค้าถึงมือท่าน</li>
						<li>ผู้ให้บริการระบบคลาวด์ ฐานข้อมูล และการยืนยันรหัส SMS OTP (เช่น Google Firebase) ที่มีมาตรฐานความปลอดภัยระดับสากล</li>
						<li>หน่วยงานราชการหรือเจ้าพนักงานตามที่กฎหมายกำหนด</li>
					</ul>

					<h3>4. ระยะเวลาในการเก็บรักษาข้อมูล</h3>
					<p>คลินิกจะเก็บรักษาข้อมูลส่วนบุคคลของท่านตลอดระยะเวลาที่ท่านเป็นลูกค้าหรือสมาชิก และเก็บต่อเนื่องตามระยะเวลาที่กฎหมายบัญชี/ภาษี หรืออายุความตามกฎหมายกำหนด (โดยทั่วไปไม่เกิน 10 ปีหลังจากสิ้นสุดความสัมพันธ์) จากนั้นจะดำเนินการลบหรือทำให้ไม่สามารถระบุตัวตนได้</p>

					<h3>5. สิทธิของเจ้าของข้อมูลส่วนบุคคล</h3>
					<p>ภายใต้ พ.ร.บ. คุ้มครองข้อมูลส่วนบุคคล พ.ศ. 2562 ท่านมีสิทธิขอเข้าถึงและขอรับสำเนาข้อมูล, ขอแก้ไขข้อมูลให้ถูกต้อง, ขอให้ลบหรือทำลายข้อมูล, ขอระงับการใช้ข้อมูล, ขอถอนความยินยอม รวมถึงสิทธิในการร้องเรียนต่อคณะกรรมการคุ้มครองข้อมูลส่วนบุคคล โดยสามารถติดต่อเราได้ตามช่องทางด้านล่าง</p>
					' . $contact_box . '
				</div>',
			),

			'terms' => array(
				'slug'    => 'terms-and-conditions-iris',
				'title'   => 'ข้อกำหนดและเงื่อนไขการใช้บริการ (Terms & Conditions)',
				'content' => '<div class="iris-legal-doc" style="max-width:820px;margin:0 auto;line-height:1.8;color:#1e293b;">
					<p style="color:#64748b;font-size:13px;">ปรับปรุงล่าสุด: ' . esc_html( $updated ) . '</p>
					<p>กรุณาอ่านข้อกำหนดและเงื่อนไขฉบับนี้โดยละเอียดก่อนใช้งานเว็บไซต์ ร้านค้าออนไลน์ และระบบจองคิวของ <strong>' . esc_html( $brand ) . '</strong> การเข้าใช้งานหรือสั่งซื้อสินค้าถือว่าท่านตกลงยอมรับเงื่อนไขทั้งหมดดังต่อไปนี้</p>

					<h3>1. ขอบเขตบริการและบัญชีผู้ใช้งาน</h3>
					<ul>
						<li>ผู้ใช้บริการต้องให้ข้อมูลชื่อ-นามสกุล หมายเลขโทรศัพท์ และที่อยู่จัดส่งที่ถูกต้องเป็นความจริง</li>
						<li>การเข้าถึงข้อมูลสมาชิก คอร์สคงเหลือ และประวัติคำสั่งซื้อผ่านเว็บไซต์ต้องผ่านการยืนยันตัวตนด้วยรหัส SMS OTP เพื่อความปลอดภัยของข้อมูลเจ้าของบัญชี</li>
					</ul>

					<h3>2. ราคาสินค้าและสิทธิ์ส่วนลดสมาชิก VIP</h3>
					<ul>
						<li>ราคาสินค้าที่แสดงบนเว็บไซต์เป็นราคาหน้ากล่องมาตรฐานตามนโยบายบริษัท (รวมภาษีที่เกี่ยวข้องแล้วตามประกาศร้าน)</li>
						<li><strong>สิทธิ์ส่วนลดสมาชิก VIP:</strong> เมื่อสะสมยอดซื้อสินค้าสุทธิครบ <strong>5,000 บาท</strong> (ไม่รวมค่าจัดส่ง/ค่าธรรมเนียม COD) จะได้รับสิทธิ์อัปเกรดเป็นสมาชิก VIP โดยได้รับส่วนลดตามหมวดแบรนด์ที่บริษัทกำหนด (เช่น กลุ่มผลิตภัณฑ์ IRIS ลด 25%, กลุ่ม Purefresh และ Jeness ลด 20% ยกเว้นสินค้าขนาดทดลอง/สบู่มินิ/สินค้าแบบซองที่เป็นราคาเต็มมาตรฐาน)</li>
						<li>แต้มสะสมเครือข่ายและคูปองส่วนลดไม่สามารถแลกเปลี่ยนหรือทอนเป็นเงินสดได้</li>
					</ul>

					<h3>3. การจองคิวและคอร์สทรีทเม้นท์</h3>
					<ul>
						<li>การจองคิวออนไลน์จะมีผลสมบูรณ์เมื่อได้รับการยืนยันตารางเวลาจากระบบหรือเจ้าหน้าที่</li>
						<li>หากต้องการเลื่อนหรือยกเลิกนัดหมาย กรุณาแจ้งล่วงหน้าอย่างน้อย 2–4 ชั่วโมงก่อนเวลานัด</li>
						<li>เงื่อนไขและอายุการใช้งานของคอร์สทรีทเม้นท์เป็นไปตามรายละเอียดที่ระบุในแต่ละแพ็กเกจ</li>
					</ul>

					<h3>4. การแบ่งจ่ายตรงกับร้าน (กรณีเปิดให้บริการ)</h3>
					<p>สิทธิ์และวงเงินแบ่งจ่ายตรงกับร้านพิจารณาตามระดับสถานะสมาชิกและเงื่อนไขที่สาขากำหนด ลูกค้าตกลงชำระค่างวดตามกำหนดเวลา หากผิดนัดชำระทางร้านขอสงวนสิทธิ์ระงับสิทธิ์การแบ่งจ่ายในอนาคต</p>

					<h3>5. ทรัพย์สินทางปัญญาและการแก้ไขข้อกำหนด</h3>
					<p>เครื่องหมายการค้า ภาพถ่าย บทความ และซอฟต์แวร์บนเว็บไซต์นี้เป็นทรัพย์สินของบริษัทและผู้พัฒนา ห้ามคัดลอกหรือนำไปใช้เพื่อการค้าโดยไม่ได้รับอนุญาตเป็นลายลักษณ์อักษร ทั้งนี้บริษัทขอสงวนสิทธิ์ปรับปรุงข้อกำหนดได้ตามความเหมาะสม</p>
					' . $contact_box . '
				</div>',
			),

			'shipping' => array(
				'slug'    => 'shipping-return-policy-iris',
				'title'   => 'นโยบายการจัดส่ง การคืนสินค้า และการคืนเงิน',
				'content' => '<div class="iris-legal-doc" style="max-width:820px;margin:0 auto;line-height:1.8;color:#1e293b;">
					<p style="color:#64748b;font-size:13px;">ปรับปรุงล่าสุด: ' . esc_html( $updated ) . '</p>
					<p><strong>' . esc_html( $brand ) . '</strong> มุ่งมั่นจัดส่งผลิตภัณฑ์ของแท้ 100% ถึงมือลูกค้าอย่างรวดเร็วและปลอดภัย โดยมีรายละเอียดและเงื่อนไขดังนี้</p>

					<h3>1. การจัดส่งสินค้าและบริการเก็บเงินปลายทาง (COD)</h3>
					<ul>
						<li><strong>รอบการจัดส่ง:</strong> จัดส่งทุกวันทำการ ตัดรอบตามเวลาที่สาขากำหนด ระยะเวลาจัดส่งโดยประมาณ 1–3 วันทำการ (ขึ้นอยู่กับพื้นที่ปลายทางและบริษัทขนส่ง เช่น Flash Express, J&amp;T Express, KEX, ไปรษณีย์ไทย EMS)</li>
						<li><strong>โปรโมชันส่งฟรี &amp; ฟรีค่า COD:</strong> เมื่อมียอดสั่งซื้อสินค้าสุทธิครบ <strong>300 บาทขึ้นไป</strong> รับสิทธิ์จัดส่งฟรีและฟรีค่าธรรมเนียมเก็บเงินปลายทาง (ระบบใส่โค้ด <code>FREECOD300</code> ให้อัตโนมัติตามเงื่อนไข)</li>
						<li>ลูกค้าสามารถตรวจสอบเลขพัสดุ (Tracking Number) ได้ทันทีในเมนู "คำสั่งซื้อของฉัน" เมื่อสาขาทำการจัดส่งแล้ว</li>
					</ul>

					<h3>2. การยกเลิกคำสั่งซื้อ</h3>
					<ul>
						<li>ลูกค้าสามารถแจ้งขอยกเลิกคำสั่งซื้อได้ก่อนที่ร้านจะทำการแพ็กและส่งมอบพัสดุให้บริษัทขนส่ง</li>
						<li>สำหรับคำสั่งซื้อแบบเก็บเงินปลายทาง (COD) กรุณารับสายเจ้าหน้าที่ขนส่งและรับพัสดุตามที่อยู่จริง หากปฏิเสธการรับสินค้าโดยไม่มีเหตุอันควร ทางร้านขอสงวนสิทธิ์จำกัดการใช้บริการ COD ในครั้งถัดไป</li>
					</ul>

					<h3>3. เงื่อนไขการเปลี่ยน/คืนสินค้า และการรับประกัน</h3>
					<ul>
						<li><strong>กรณีสินค้าชำรุด เสียหายจากการขนส่ง หรือจัดส่งผิดรายการ:</strong> กรุณาติดต่อแจ้งเจ้าหน้าที่ภายใน <strong>7 วันนับจากวันที่ได้รับพัสดุ</strong> พร้อมแนบ <strong>วิดีโอขณะแกะกล่องพัสดุแบบต่อเนื่องไม่ตัดต่อ</strong> และภาพถ่ายสินค้า เพื่อดำเนินการเปลี่ยนสินค้าชิ้นใหม่หรือคืนเงินให้โดยไม่มีค่าใช้จ่ายเพิ่มเติม</li>
						<li><strong>สินค้าที่ไม่สามารถรับคืนได้:</strong> สินค้าที่ถูกแกะซีล เปิดใช้งานแล้ว หรือเสียหายจากการใช้งาน/เก็บรักษาที่ไม่เหมาะสมของลูกค้า (เนื่องจากเป็นผลิตภัณฑ์ดูแลผิวเพื่อสุขอนามัย)</li>
					</ul>

					<h3>4. การคืนเงิน (Refund)</h3>
					<p>เมื่อทางร้านตรวจสอบและอนุมัติการคืนเงินเรียบร้อยแล้ว จะดำเนินการโอนเงินคืนเข้าบัญชีธนาคารของลูกค้าภายใน <strong>3–7 วันทำการ</strong> (กรณีชำระผ่านบัตรเครดิต/ช่องทางอิเล็กทรอนิกส์ ระยะเวลาเป็นไปตามรอบบัญชีของธนาคารผู้ออกบัตร)</p>
					' . $contact_box . '
				</div>',
			),

			'cookies' => array(
				'slug'    => 'cookie-policy-iris',
				'title'   => 'นโยบายคุกกี้ (Cookie Policy)',
				'content' => '<div class="iris-legal-doc" style="max-width:820px;margin:0 auto;line-height:1.8;color:#1e293b;">
					<p style="color:#64748b;font-size:13px;">ปรับปรุงล่าสุด: ' . esc_html( $updated ) . '</p>
					<p>เว็บไซต์ <strong>' . esc_html( $site ) . '</strong> ของ <strong>' . esc_html( $brand ) . '</strong> มีการใช้งานคุกกี้ (Cookies) และพื้นที่จัดเก็บข้อมูลบนเบราว์เซอร์ (Local Storage) เพื่อช่วยให้ท่านใช้งานร้านค้าออนไลน์ได้อย่างราบรื่นและปลอดภัย</p>

					<h3>1. คุกกี้คืออะไร?</h3>
					<p>คุกกี้คือไฟล์ข้อความขนาดเล็กที่ถูกจัดเก็บบนคอมพิวเตอร์หรืออุปกรณ์มือถือของท่านเมื่อเข้าชมเว็บไซต์ เพื่อจดจำการตั้งค่า ตะกร้าสินค้า และสถานะการเข้าสู่ระบบของท่าน</p>

					<h3>2. ประเภทคุกกี้ที่เราใช้งาน</h3>
					<ul>
						<li><strong>คุกกี้ที่มีความจำเป็นอย่างยิ่ง (Strictly Necessary Cookies):</strong> จำเป็นต่อการทำงานหลักของเว็บไซต์ เช่น การเก็บรายการสินค้าในตะกร้า, การยืนยันตัวตนด้วย SMS OTP (Firebase Auth / reCAPTCHA) และการรักษาความปลอดภัยของระบบ</li>
						<li><strong>คุกกี้เพื่อการทำงานและจดจำการตั้งค่า (Functional Cookies):</strong> ช่วยจดจำสถานะการเข้าสู่ระบบสมาชิก ที่อยู่จัดส่งเดิม และการตั้งค่าการแสดงผล เพื่อให้ท่านไม่ต้องกรอกข้อมูลซ้ำทุกครั้ง</li>
						<li><strong>คุกกี้เพื่อการวิเคราะห์และปรับปรุงบริการ (Analytics Cookies):</strong> ใช้ประเมินประสิทธิภาพการโหลดหน้าเว็บและปรับปรุงประสบการณ์ใช้งานให้ดียิ่งขึ้น</li>
					</ul>

					<h3>3. การจัดการและปิดการใช้งานคุกกี้</h3>
					<p>ท่านสามารถตั้งค่าเบราว์เซอร์ (Chrome, Safari, Edge, Firefox) เพื่อปฏิเสธหรือลบคุกกี้ได้ตลอดเวลา อย่างไรก็ตาม การปิดคุกกี้ที่มีความจำเป็นอาจส่งผลให้บางฟังก์ชัน เช่น ตะกร้าสินค้า หรือการเข้าสู่ระบบสมาชิกทำงานได้ไม่สมบูรณ์</p>
					' . $contact_box . '
				</div>',
			),

			'disclaimer' => array(
				'slug'    => 'medical-disclaimer-iris',
				'title'   => 'คำชี้แจงผลิตภัณฑ์และบริการความงาม (Medical & Cosmetic Disclaimer)',
				'content' => '<div class="iris-legal-doc" style="max-width:820px;margin:0 auto;line-height:1.8;color:#1e293b;">
					<p style="color:#64748b;font-size:13px;">ปรับปรุงล่าสุด: ' . esc_html( $updated ) . '</p>
					<p>เพื่อความถูกต้องตาม <strong>พระราชบัญญัติเครื่องสำอาง</strong> และ <strong>พระราชบัญญัติสถานพยาบาล</strong> <strong>' . esc_html( $brand ) . '</strong> ขอชี้แจงข้อมูลสำคัญให้แก่ผู้ใช้บริการทุกท่านทราบดังนี้:</p>

					<h3>1. ข้อมูลผลิตภัณฑ์ดูแลผิว (เครื่องสำอาง)</h3>
					<ul>
						<li>ผลิตภัณฑ์ที่จำหน่ายบนเว็บไซต์เป็นผลิตภัณฑ์เครื่องสำอางและผลิตภัณฑ์ดูแลผิวตามมาตรฐานบริษัท ไม่มีผลในการป้องกันหรือรักษาโรค</li>
						<li>ผลลัพธ์การใช้ผลิตภัณฑ์ขึ้นอยู่กับสภาพผิว พันธุกรรม พฤติกรรมการดูแลผิว และความสม่ำเสมอของแต่ละบุคคล</li>
						<li>แนะนำให้ทดสอบการแพ้บริเวณท้องแขนหรือหลังใบหูก่อนเริ่มใช้งานจริง หากเกิดอาการระคายเคือง ผื่นแดง หรือผิดปกติ ควรหยุดใช้ทันทีและปรึกษาแพทย์หรือเภสัชกร</li>
					</ul>

					<h3>2. บทความความรู้และระบบวิเคราะห์ผิวเบื้องต้น (AI Skin Check)</h3>
					<ul>
						<li>บทความดูแลผิว คู่มือ และผลการประเมินจากระบบ AI วิเคราะห์ผิวบนเว็บไซต์จัดทำขึ้นเพื่อให้ข้อมูลและคำแนะนำเบื้องต้นเท่านั้น <strong>ไม่สามารถใช้ทดแทนการตรวจวินิจฉัยหรือคำแนะนำจากแพทย์ผู้เชี่ยวชาญได้</strong></li>
						<li>หากท่านมีโรคผิวหนังเรื้อรัง กำลังตั้งครรภ์ ให้นมบุตร หรืออยู่ระหว่างการรักษาด้วยยา ควรแจ้งเจ้าหน้าที่และปรึกษาแพทย์ก่อนเลือกใช้ผลิตภัณฑ์หรือเข้ารับบริการทรีทเม้นท์</li>
					</ul>
					' . $contact_box . '
				</div>',
			),
		);
	}

	/**
	 * สร้างหรืออัปเดตหน้ากฎหมายทั้ง 5 หน้าใน WordPress
	 * @param bool $overwrite_existing หากเป็น true จะอัปเดตเนื้อหาเดิมด้วย
	 */
	public static function install_pages( $overwrite_existing = false ) {
		$opts = get_option( Iris_Clinic_App_WP::OPTION_KEY, array() );
		$defs = self::get_definitions( is_array( $opts ) ? $opts : array() );
		$saved_ids = get_option( self::LEGAL_OPTION_KEY, array() );
		if ( ! is_array( $saved_ids ) ) {
			$saved_ids = array();
		}

		$created_count = 0;
		$updated_count = 0;

		foreach ( $defs as $key => $page ) {
			$existing_id = ! empty( $saved_ids[ $key ] ) ? absint( $saved_ids[ $key ] ) : 0;
			$existing_post = $existing_id ? get_post( $existing_id ) : null;

			if ( ! $existing_post || 'trash' === $existing_post->post_status ) {
				$by_slug = get_page_by_path( $page['slug'] );
				if ( $by_slug && 'trash' !== $by_slug->post_status ) {
					$existing_post = $by_slug;
					$existing_id   = $by_slug->ID;
				}
			}

			if ( $existing_post && 'trash' !== $existing_post->post_status ) {
				$saved_ids[ $key ] = $existing_post->ID;
				if ( $overwrite_existing ) {
					wp_update_post(
						array(
							'ID'           => $existing_post->ID,
							'post_title'   => $page['title'],
							'post_content' => $page['content'],
							'post_status'  => 'publish',
						)
					);
					$updated_count++;
				}
			} else {
				$new_id = wp_insert_post(
					array(
						'post_title'   => $page['title'],
						'post_name'    => $page['slug'],
						'post_content' => $page['content'],
						'post_status'  => 'publish',
						'post_type'    => 'page',
					)
				);
				if ( $new_id && ! is_wp_error( $new_id ) ) {
					$saved_ids[ $key ] = $new_id;
					$created_count++;
				}
			}
		}

		update_option( self::LEGAL_OPTION_KEY, $saved_ids );

		// ตั้งค่าหน้า Privacy Policy หลักของ WordPress อัตโนมัติหากยังไม่ได้ตั้ง
		if ( ! empty( $saved_ids['privacy'] ) && ! get_option( 'wp_page_for_privacy_policy' ) ) {
			update_option( 'wp_page_for_privacy_policy', absint( $saved_ids['privacy'] ) );
		}

		return array(
			'created' => $created_count,
			'updated' => $updated_count,
			'ids'     => $saved_ids,
		);
	}

	/**
	 * Shortcode [iris_legal_links] แสดงลิงก์รวมเอกสารกฎหมายทั้ง 5 หน้าสำหรับวางท้ายเว็บ (Footer)
	 */
	public static function render_legal_links_shortcode() {
		$saved_ids = get_option( self::LEGAL_OPTION_KEY, array() );
		if ( empty( $saved_ids ) || ! is_array( $saved_ids ) ) {
			return '';
		}
		$labels = array(
			'privacy'    => 'นโยบายความเป็นส่วนตัว (PDPA)',
			'terms'      => 'ข้อกำหนดและเงื่อนไข',
			'shipping'   => 'การจัดส่งและการคืนสินค้า',
			'cookies'    => 'นโยบายคุกกี้',
			'disclaimer' => 'คำชี้แจงผลิตภัณฑ์และบริการ',
		);
		$links = array();
		foreach ( $labels as $key => $label ) {
			if ( ! empty( $saved_ids[ $key ] ) && 'publish' === get_post_status( $saved_ids[ $key ] ) ) {
				$url = get_permalink( $saved_ids[ $key ] );
				if ( $url ) {
					$links[] = '<a href="' . esc_url( $url ) . '" style="color:#0f766e;text-decoration:none;font-weight:600;">' . esc_html( $label ) . '</a>';
				}
			}
		}
		if ( empty( $links ) ) {
			return '';
		}
		return '<div class="iris-legal-links-bar" style="display:flex;flex-wrap:wrap;justify-content:center;gap:10px 18px;padding:12px 16px;font-size:12px;font-family:-apple-system,BlinkMacSystemFont,sans-serif;border-top:1px solid #e2e8f0;background:#f8fafc;">' . implode( '<span style="color:#cbd5e1;">•</span>', $links ) . '</div>';
	}
}

