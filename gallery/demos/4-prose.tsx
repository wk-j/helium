import { Prose } from "@wk-j/helium";

export const about = { group: "words", title: "Prose", note: "Written text, such as Markdown that was rendered. Thai has the same font, and room for its marks." };

export default function Demo() {
  return (
    <Prose>
      <h2>ผลทดสอบบน staging</h2>
      <p>
        ระบบคำนวณยอดรวมถูกต้องทุกกรณี ยกเว้นคำสั่งซื้อที่มีส่วนลดซ้อนกัน ซึ่งต้องแก้ใน <code>totals.ts</code> ก่อนปล่อย
      </p>
      <ul>
        <li>
          <strong>ผ่าน</strong>: 128 กรณี ใช้เวลา 2.4 วินาที
        </li>
        <li>
          <strong>ไม่ผ่าน</strong>: 1 กรณี ยอดต่างกัน 0.01 บาท
        </li>
      </ul>
      <table>
        <thead>
          <tr>
            <th>worker</th>
            <th>first run</th>
            <th>second run</th>
          </tr>
        </thead>
        <tbody>
          <tr>
            <td>1</td>
            <td>84.7 s</td>
            <td>62.0 s</td>
          </tr>
          <tr>
            <td>4</td>
            <td>23.6 s</td>
            <td>29.0 s</td>
          </tr>
        </tbody>
      </table>
    </Prose>
  );
}
