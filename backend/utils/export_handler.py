import logging
from pathlib import Path
from datetime import datetime
from typing import List, Dict, Any
import json

logger = logging.getLogger(__name__)

class ExportHandler:
    """Handle export of evaluation results to various formats"""

    EXPORT_DIR = Path("exports")

    def __init__(self):
        self.EXPORT_DIR.mkdir(exist_ok=True)

    def export_to_pdf(
        self,
        evaluations: List[Dict[str, Any]],
        session_name: str,
        subject: str
    ) -> str:
        """Export evaluations to PDF format"""
        try:
            from reportlab.lib.pagesizes import letter, A4
            from reportlab.lib import colors
            from reportlab.lib.styles import getSampleStyleSheet, ParagraphStyle
            from reportlab.lib.units import inch
            from reportlab.platypus import SimpleDocTemplate, Table, TableStyle, Paragraph, Spacer, PageBreak
            from reportlab.lib.enums import TA_CENTER, TA_LEFT

            pdf_path = self.EXPORT_DIR / f"{session_name}_{datetime.now().strftime('%Y%m%d_%H%M%S')}.pdf"

            doc = SimpleDocTemplate(str(pdf_path), pagesize=A4)
            story = []

            # Title
            styles = getSampleStyleSheet()
            title_style = ParagraphStyle(
                'CustomTitle',
                parent=styles['Heading1'],
                fontSize=16,
                textColor=colors.HexColor('#1e40af'),
                spaceAfter=6,
                alignment=TA_CENTER
            )

            story.append(Paragraph(f"Assessment Report: {session_name}", title_style))
            story.append(Paragraph(f"Subject: {subject}", styles['Normal']))
            story.append(Paragraph(f"Generated: {datetime.now().strftime('%Y-%m-%d %H:%M:%S')}", styles['Normal']))
            story.append(Spacer(1, 0.3 * inch))

            # Summary Statistics
            if evaluations:
                total_marks = sum(e.get("total_marks", 0) for e in evaluations)
                avg_percentage = sum(e.get("percentage", 0) for e in evaluations) / len(evaluations)

                summary = f"""
                Total Students: {len(evaluations)} | 
                Total Marks: {total_marks} | 
                Average: {avg_percentage:.1f}%
                """
                story.append(Paragraph(summary, styles['Normal']))
                story.append(Spacer(1, 0.2 * inch))

            # Detailed Results Table
            table_data = [["Roll No.", "Student Name", "Marks", "Total", "Percentage", "Grade"]]

            for eval in evaluations:
                grade = self._calculate_grade(eval.get("percentage", 0))
                table_data.append([
                    str(eval.get("roll_number", "")),
                    str(eval.get("student_name", ""))[:20],
                    f"{eval.get('marks_obtained', 0):.1f}",
                    f"{eval.get('total_marks', 10)}",
                    f"{eval.get('percentage', 0):.1f}%",
                    grade
                ])

            table = Table(table_data, colWidths=[1.2*inch, 1.5*inch, 0.8*inch, 0.8*inch, 1*inch, 0.6*inch])
            table.setStyle(TableStyle([
                ('BACKGROUND', (0, 0), (-1, 0), colors.HexColor('#1e40af')),
                ('TEXTCOLOR', (0, 0), (-1, 0), colors.whitesmoke),
                ('ALIGN', (0, 0), (-1, -1), 'CENTER'),
                ('FONTNAME', (0, 0), (-1, 0), 'Helvetica-Bold'),
                ('FONTSIZE', (0, 0), (-1, 0), 10),
                ('BOTTOMPADDING', (0, 0), (-1, 0), 12),
                ('BACKGROUND', (0, 1), (-1, -1), colors.beige),
                ('GRID', (0, 0), (-1, -1), 1, colors.black)
            ]))

            story.append(table)
            story.append(PageBreak())

            # Detailed Evaluation for each student
            for eval in evaluations:
                story.append(Paragraph(f"Student: {eval.get('student_name', 'N/A')}", styles['Heading2']))
                story.append(Paragraph(f"Roll Number: {eval.get('roll_number', 'N/A')}", styles['Normal']))
                story.append(Paragraph(
                    f"Marks: {eval.get('marks_obtained', 0)}/{eval.get('total_marks', 10)} ({eval.get('percentage', 0):.1f}%)",
                    styles['Normal']
                ))
                story.append(Paragraph(f"Feedback: {eval.get('feedback', 'N/A')}", styles['Normal']))

                # Question-wise scores
                if eval.get("question_wise_scores"):
                    story.append(Spacer(1, 0.1 * inch))
                    story.append(Paragraph("Question-wise Breakdown:", styles['Heading3']))

                    q_data = [["Q", "Marks", "Feedback"]]
                    for q_score in eval["question_wise_scores"]:
                        q_data.append([
                            str(q_score.get("question_number", "")),
                            f"{q_score.get('marks_obtained', 0)}/{q_score.get('marks_total', 1)}",
                            str(q_score.get('feedback', ''))[:50]
                        ])

                    q_table = Table(q_data, colWidths=[0.5*inch, 1.2*inch, 3.8*inch])
                    q_table.setStyle(TableStyle([
                        ('BACKGROUND', (0, 0), (-1, 0), colors.grey),
                        ('TEXTCOLOR', (0, 0), (-1, 0), colors.whitesmoke),
                        ('ALIGN', (0, 0), (-1, -1), 'LEFT'),
                        ('GRID', (0, 0), (-1, -1), 1, colors.grey),
                        ('FONTSIZE', (0, 0), (-1, -1), 8)
                    ]))
                    story.append(q_table)

                story.append(Spacer(1, 0.3 * inch))

            doc.build(story)
            logger.info(f"PDF exported: {pdf_path}")
            return str(pdf_path)

        except Exception as e:
            logger.error(f"Error exporting to PDF: {e}")
            raise

    def export_to_excel(
        self,
        evaluations: List[Dict[str, Any]],
        session_name: str,
        subject: str
    ) -> str:
        """Export evaluations to Excel format"""
        try:
            from openpyxl import Workbook
            from openpyxl.styles import Font, PatternFill, Alignment, Border, Side

            excel_path = self.EXPORT_DIR / f"{session_name}_{datetime.now().strftime('%Y%m%d_%H%M%S')}.xlsx"

            wb = Workbook()
            ws = wb.active
            ws.title = "Evaluations"

            # Header
            headers = ["Roll No.", "Student Name", "Marks Obtained", "Total Marks", "Percentage", "Grade", "Feedback"]
            ws.append(headers)

            # Style header
            header_fill = PatternFill(start_color="1e40af", end_color="1e40af", fill_type="solid")
            header_font = Font(bold=True, color="FFFFFF", size=11)

            for cell in ws[1]:
                cell.fill = header_fill
                cell.font = header_font
                cell.alignment = Alignment(horizontal="center", vertical="center")

            # Add data
            for eval in evaluations:
                grade = self._calculate_grade(eval.get("percentage", 0))
                row = [
                    str(eval.get("roll_number", "")),
                    str(eval.get("student_name", "")),
                    round(eval.get("marks_obtained", 0), 2),
                    int(eval.get("total_marks", 10)),
                    f"{eval.get('percentage', 0):.1f}%",
                    grade,
                    str(eval.get("feedback", ""))[:100]
                ]
                ws.append(row)

            # Set column widths
            ws.column_dimensions['A'].width = 12
            ws.column_dimensions['B'].width = 20
            ws.column_dimensions['C'].width = 15
            ws.column_dimensions['D'].width = 12
            ws.column_dimensions['E'].width = 12
            ws.column_dimensions['F'].width = 8
            ws.column_dimensions['G'].width = 30

            # Add detailed sheet with question-wise scores
            if evaluations and evaluations[0].get("question_wise_scores"):
                ws_detail = wb.create_sheet("Detailed Scores")

                detail_headers = ["Student", "Roll No.", "Question", "Marks Obtained", "Total Marks", "Feedback"]
                ws_detail.append(detail_headers)

                for cell in ws_detail[1]:
                    cell.fill = header_fill
                    cell.font = header_font

                for eval in evaluations:
                    for q_score in eval.get("question_wise_scores", []):
                        row = [
                            str(eval.get("student_name", "")),
                            str(eval.get("roll_number", "")),
                            int(q_score.get("question_number", 0)),
                            round(q_score.get("marks_obtained", 0), 2),
                            round(q_score.get("marks_total", 1), 2),
                            str(q_score.get("feedback", ""))
                        ]
                        ws_detail.append(row)

                ws_detail.column_dimensions['A'].width = 20
                ws_detail.column_dimensions['B'].width = 12
                ws_detail.column_dimensions['C'].width = 10
                ws_detail.column_dimensions['D'].width = 15
                ws_detail.column_dimensions['E'].width = 12
                ws_detail.column_dimensions['F'].width = 30

            wb.save(str(excel_path))
            logger.info(f"Excel exported: {excel_path}")
            return str(excel_path)

        except Exception as e:
            logger.error(f"Error exporting to Excel: {e}")
            raise

    def export_to_docx(
        self,
        evaluations: List[Dict[str, Any]],
        session_name: str,
        subject: str
    ) -> str:
        """Export evaluations to Word format"""
        try:
            from docx import Document
            from docx.shared import Inches, Pt, RGBColor
            from docx.enum.text import WD_ALIGN_PARAGRAPH

            docx_path = self.EXPORT_DIR / f"{session_name}_{datetime.now().strftime('%Y%m%d_%H%M%S')}.docx"

            doc = Document()

            # Title
            title = doc.add_heading(f"Assessment Report: {session_name}", level=1)
            title.alignment = WD_ALIGN_PARAGRAPH.CENTER

            # Metadata
            doc.add_paragraph(f"Subject: {subject}")
            doc.add_paragraph(f"Generated: {datetime.now().strftime('%Y-%m-%d %H:%M:%S')}")
            doc.add_paragraph()

            # Summary
            if evaluations:
                avg_percentage = sum(e.get("percentage", 0) for e in evaluations) / len(evaluations)
                doc.add_paragraph(
                    f"Summary: {len(evaluations)} students evaluated | "
                    f"Average Score: {avg_percentage:.1f}%"
                )

            # Results table
            table = doc.add_table(rows=1, cols=6)
            table.style = 'Light Grid Accent 1'

            hdr_cells = table.rows[0].cells
            hdr_cells[0].text = "Roll No."
            hdr_cells[1].text = "Student Name"
            hdr_cells[2].text = "Marks"
            hdr_cells[3].text = "Total"
            hdr_cells[4].text = "Percentage"
            hdr_cells[5].text = "Grade"

            for eval in evaluations:
                row_cells = table.add_row().cells
                grade = self._calculate_grade(eval.get("percentage", 0))
                row_cells[0].text = str(eval.get("roll_number", ""))
                row_cells[1].text = str(eval.get("student_name", ""))
                row_cells[2].text = f"{eval.get('marks_obtained', 0):.1f}"
                row_cells[3].text = f"{eval.get('total_marks', 10)}"
                row_cells[4].text = f"{eval.get('percentage', 0):.1f}%"
                row_cells[5].text = grade

            doc.add_paragraph()

            # Detailed evaluations
            for eval in evaluations:
                doc.add_heading(f"Student: {eval.get('student_name', 'N/A')}", level=2)
                doc.add_paragraph(f"Roll Number: {eval.get('roll_number', 'N/A')}")
                doc.add_paragraph(
                    f"Marks: {eval.get('marks_obtained', 0)}/{eval.get('total_marks', 10)} "
                    f"({eval.get('percentage', 0):.1f}%)"
                )
                doc.add_paragraph(f"Feedback: {eval.get('feedback', 'N/A')}")

                # Question-wise scores
                if eval.get("question_wise_scores"):
                    doc.add_paragraph("Question-wise Scores:", style='Heading 3')
                    q_table = doc.add_table(rows=1, cols=4)
                    q_table.style = 'Light Grid'

                    q_hdr = q_table.rows[0].cells
                    q_hdr[0].text = "Question"
                    q_hdr[1].text = "Marks"
                    q_hdr[2].text = "Total"
                    q_hdr[3].text = "Feedback"

                    for q_score in eval["question_wise_scores"]:
                        q_row = q_table.add_row().cells
                        q_row[0].text = str(q_score.get("question_number", ""))
                        q_row[1].text = f"{q_score.get('marks_obtained', 0):.1f}"
                        q_row[2].text = f"{q_score.get('marks_total', 1):.1f}"
                        q_row[3].text = str(q_score.get('feedback', ''))[:100]

                doc.add_paragraph()

            doc.save(str(docx_path))
            logger.info(f"Word document exported: {docx_path}")
            return str(docx_path)

        except Exception as e:
            logger.error(f"Error exporting to Word: {e}")
            raise

    @staticmethod
    def _calculate_grade(percentage: float) -> str:
        """Calculate grade based on percentage"""
        if percentage >= 90:
            return "A+"
        elif percentage >= 80:
            return "A"
        elif percentage >= 70:
            return "B"
        elif percentage >= 60:
            return "C"
        elif percentage >= 50:
            return "D"
        else:
            return "F"
