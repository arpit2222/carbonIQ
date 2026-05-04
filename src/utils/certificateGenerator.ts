import jsPDF from 'jspdf';
import type { CarbonCalculationResult } from './ipccFormula';

export function generateRetirementCertificate(calc: CarbonCalculationResult, walletAddress: string): void {
  const doc = new jsPDF();
  const certId = `CIQR-${Date.now().toString(36).toUpperCase()}`;

  doc.setFillColor(16, 185, 129);
  doc.rect(0, 0, 210, 40, 'F');
  doc.setTextColor(255, 255, 255);
  doc.setFontSize(22);
  doc.setFont('helvetica', 'bold');
  doc.text('CARBON OFFSET CERTIFICATE', 105, 18, { align: 'center' });
  doc.setFontSize(12);
  doc.text('CarbonIQ Platform - IPCC Tier 1 Verified Calculation', 105, 30, { align: 'center' });

  doc.setTextColor(0, 0, 0);
  doc.setFontSize(10);
  doc.text(`Certificate ID: ${certId}`, 14, 52);
  doc.text(`Issued: ${new Date().toLocaleDateString('en-IN')}`, 14, 60);
  doc.text(`Wallet: ${walletAddress.slice(0, 10)}...${walletAddress.slice(-6)}`, 14, 68);

  doc.setFontSize(14);
  doc.setFont('helvetica', 'bold');
  doc.text('PROJECT DETAILS', 14, 85);
  doc.setFont('helvetica', 'normal');
  doc.setFontSize(11);
  doc.text(`Land Type: ${calc.landTypeLabel}`, 14, 97);
  doc.text(`Land Area: ${calc.areaHectares} hectares`, 14, 107);
  doc.text(`Region: ${calc.region}`, 14, 117);
  doc.text(`Project Duration: ${calc.years} years`, 14, 127);

  doc.setFontSize(14);
  doc.setFont('helvetica', 'bold');
  doc.text('CARBON SEQUESTRATION ESTIMATE', 14, 145);
  doc.setFont('helvetica', 'normal');
  doc.setFontSize(11);
  doc.text(`Annual Credits: ${calc.annualCredits} tCO2e/year`, 14, 157);
  doc.text(`Total Credits (${calc.years} years): ${calc.totalCredits} tCO2e`, 14, 167);
  doc.text(`Estimated Market Value: $${calc.estimatedValueUSD.toLocaleString()} USD`, 14, 177);

  doc.setFontSize(14);
  doc.setFont('helvetica', 'bold');
  doc.text('METHODOLOGY', 14, 195);
  doc.setFont('helvetica', 'normal');
  doc.setFontSize(10);
  doc.text('Formula: Credits = Area × Biomass Growth Factor × Carbon Fraction × (44/12)', 14, 207);
  doc.text(`Breakdown: ${calc.formulaBreakdown}`, 14, 217);
  doc.text(`Source: ${calc.ipccSource}`, 14, 227);
  doc.text(`Confidence Level: ${calc.confidenceLevel}`, 14, 237);

  doc.setFillColor(243, 244, 246);
  doc.rect(0, 255, 210, 42, 'F');
  doc.setFontSize(9);
  doc.setTextColor(107, 114, 128);
  doc.text('This certificate represents an estimated carbon sequestration calculation using IPCC 2006 Tier 1 methodology.', 105, 265, { align: 'center' });
  doc.text('It is not a verified carbon credit. Professional verification by an accredited VVB is required for market trading.', 105, 273, { align: 'center' });
  doc.text('CarbonIQ | Hackathon Submission | Powered by Azure OpenAI', 105, 285, { align: 'center' });

  doc.save(`CarbonIQ_Certificate_${certId}.pdf`);
}
