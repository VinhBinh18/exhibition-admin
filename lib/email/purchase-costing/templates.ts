import {
  buildPurchaseRangeBlockHtml,
  displayPurchaseCostingOrEmpty,
  escapePurchaseCostingHtml,
  extractPurchaseWfxColorLabel,
  formatPurchaseCostsheetCodeForMail,
  formatPurchaseYesNo,
  hasPurchaseConsumptionId,
  isPurchaseNoveltyRangeName,
  parsePurchaseTechniqueLines,
  resolvePurchaseCreatedByLabel,
  resolvePurchaseStyleName,
  resolvePurchaseStyleRangeName,
  type PurchaseCostingRecord,
  type PurchaseInformationRecord,
  type PurchaseRecipientTemplateKey,
} from "./helpers";

function getPurchaseEmailEnv() {
  return {
    serverLabel: process.env.EMAIL_SERVER_LABEL?.trim() || "Test",
    appUrl:
      process.env.EMAIL_APP_URL?.trim() ||
      "https://costing-test.ppj-international.com/",
    teamUrl:
      process.env.EMAIL_TEAM_URL?.trim() ||
      "https://sts.ppj-international.com/",
  };
}

function buildPurchaseConsumptionChangedTemplateHtml(args: {
  fullName: string;
  purchaseCosting: PurchaseCostingRecord;
  purchaseInformation: PurchaseInformationRecord;
  saleGroup: string;
}): string {
  const { serverLabel, appUrl, teamUrl } = getPurchaseEmailEnv();
  const consumptionDocId = displayPurchaseCostingOrEmpty(args.purchaseCosting.ConsumptionId);
  const styleName = displayPurchaseCostingOrEmpty(
    resolvePurchaseStyleName(args.purchaseCosting, args.purchaseInformation)
  );
  const costSheet = displayPurchaseCostingOrEmpty(
    formatPurchaseCostsheetCodeForMail(args.purchaseCosting)
  );
  const buyer = displayPurchaseCostingOrEmpty(args.purchaseInformation.BuyerName);
  const saleGroup = displayPurchaseCostingOrEmpty(args.saleGroup);
  const isEmbroidery = formatPurchaseYesNo(args.purchaseInformation.IsEmbroidery);
  const isPrint = formatPurchaseYesNo(args.purchaseInformation.IsPrint);
  const isWashing = formatPurchaseYesNo(args.purchaseInformation.IsWashing);
  const rangeName = resolvePurchaseStyleRangeName(args.purchaseInformation);
  const rangeBlockHtml = buildPurchaseRangeBlockHtml({
    rangeName,
    techniqueLines: isPurchaseNoveltyRangeName(rangeName)
      ? parsePurchaseTechniqueLines(args.purchaseInformation)
      : [],
  });
  const changedBy = displayPurchaseCostingOrEmpty(
    resolvePurchaseCreatedByLabel(args.purchaseCosting, args.purchaseInformation)
  );
  const server = escapePurchaseCostingHtml(serverLabel);

  return `
    <!DOCTYPE html PUBLIC "-//W3C//DTD XHTML 1.0 Transitional//EN" "http://www.w3.org/TR/xhtml1/DTD/xhtml1-transitional.dtd">
    <html xmlns="http://www.w3.org/1999/xhtml">
      <head>
        <meta http-equiv="Content-Type" content="text/html; charset=UTF-8" />
        <title>GTAS Consumption</title>
        <meta name="viewport" content="width=device-width, initial-scale=1.0"/>
      </head>
      <body style="margin:0;padding:0;">
        <div style="padding:12px;background-color:#e8f5e4;font-family:Arial, Helvetica, sans-serif;color:#111;">
          <table align="center" width="600" cellpadding="0" cellspacing="0" style="border:1px solid #9ccf7a;background:#c5e5a6;">
            <tr>
              <td style="padding:8px 12px;border-bottom:1px solid #9ccf7a;">
                <span style="display:inline-block;padding:2px 10px;background:#f7e27a;font-weight:700;font-size:16px;">GTAS Consumption</span>
              </td>
            </tr>
            <tr>
              <td style="padding:16px 18px;background:#eef6ea;">
                <p style="margin:0 0 12px 0;font-size:15px;">Dear <span style="color:#ef2b22;font-weight:700;">${escapePurchaseCostingHtml(args.fullName)}</span>,</p>
                <p style="margin:0 0 16px 0;font-size:15px;">The <span style="background:#f7e27a;font-weight:600;">Consumption</span> document has been change:</p>
                <table width="100%" cellpadding="12" cellspacing="0" style="background:#d6f0d0;border:1px solid #b8dab9;">
                  <tr>
                    <td>
                      <div style="color:#ef2b22;font-weight:700;font-size:15px;margin-bottom:10px;">Document info:</div>
                      <ul style="margin:0;padding-left:20px;">
                        <li style="margin:0 0 6px 0;font-size:14px;"><span style="font-weight:700;"><span style="background:#f7e27a;">Consumption</span> Doc. ID:</span> ${consumptionDocId}</li>
                        <li style="margin:0 0 6px 0;font-size:14px;"><span style="font-weight:700;color:#ef2b22;">Server:</span> ${server}</li>
                        <li style="margin:0 0 6px 0;font-size:14px;"><span style="font-weight:700;">Style Name:</span> ${styleName}</li>
                        <li style="margin:0 0 6px 0;font-size:14px;"><span style="font-weight:700;">CostSheet:</span> ${costSheet}</li>
                        <li style="margin:0 0 6px 0;font-size:14px;"><span style="font-weight:700;">Buyer:</span> ${buyer}</li>
                        <li style="margin:0 0 6px 0;font-size:14px;"><span style="font-weight:700;">Sale Group:</span> ${saleGroup}</li>
                        <li style="margin:0 0 6px 0;font-size:14px;"><span style="font-weight:700;">Is Embroidery:</span> ${isEmbroidery}</li>
                        <li style="margin:0 0 6px 0;font-size:14px;"><span style="font-weight:700;">Is Print:</span> ${isPrint}</li>
                        <li style="margin:0 0 6px 0;font-size:14px;"><span style="font-weight:700;">Is Washing:</span> ${isWashing}</li>
                        ${rangeBlockHtml}
                        <li style="margin:0 0 6px 0;font-size:14px;"><span style="font-weight:700;">Changed by:</span> ${changedBy}</li>
                      </ul>
                    </td>
                  </tr>
                </table>
                <p style="margin:16px 0 0 0;font-size:13px;color:#333;">Please do not reply to this email. If you have any question, please contact to manager.</p>
              </td>
            </tr>
            <tr>
              <td style="padding:10px 14px;background:#c5e5a6;border-top:1px solid #9ccf7a;text-align:right;">
                <a href="${escapePurchaseCostingHtml(teamUrl)}" style="color:#1f64c4;font-weight:700;font-size:13px;text-decoration:none;">PPJ Application Team</a>
                &nbsp;|&nbsp;
                <a href="${escapePurchaseCostingHtml(appUrl)}" style="color:#176093;font-size:12px;text-decoration:none;">GTAS</a>
              </td>
            </tr>
          </table>
        </div>
      </body>
    </html>
  `.trim();
}

function buildPurchaseCostingRequestTemplateHtml(args: {
  fullName: string;
  purchaseCosting: PurchaseCostingRecord;
  purchaseInformation: PurchaseInformationRecord;
  saleGroup?: string;
}): string {
  const { serverLabel, appUrl, teamUrl } = getPurchaseEmailEnv();
  const colorLabel =
    extractPurchaseWfxColorLabel(args.purchaseCosting.WFXColor) ||
    extractPurchaseWfxColorLabel(args.purchaseInformation.Color) ||
    "-";
  const createdByName = resolvePurchaseCreatedByLabel(
    args.purchaseCosting,
    args.purchaseInformation
  );
  const rangeName = resolvePurchaseStyleRangeName(args.purchaseInformation);
  const rangeBlockHtml = buildPurchaseRangeBlockHtml({
    rangeName,
    techniqueLines: isPurchaseNoveltyRangeName(rangeName)
      ? parsePurchaseTechniqueLines(args.purchaseInformation)
      : [],
    emptyDisplay: "-",
  });

  const documentRowsBeforeRange: Array<[string, string, boolean?]> = [
    ["Server", serverLabel, true],
    [
      "Style Name",
      resolvePurchaseStyleName(args.purchaseCosting, args.purchaseInformation),
    ],
    ["Product Group", String(args.purchaseInformation.ProductGroup ?? "-")],
    ["SubCategory", String(args.purchaseInformation.SubCategory ?? "-")],
    ["Theme", String(args.purchaseInformation.Theme ?? "-")],
    ["Color", colorLabel],
    ["Season", String(args.purchaseInformation.Season ?? "-")],
    [
      "Costsheet ID",
      formatPurchaseCostsheetCodeForMail(args.purchaseCosting) || "-",
    ],
    ["Buyer", String(args.purchaseInformation.BuyerName ?? "-")],
    ...(args.saleGroup !== undefined
      ? [["Sale Group", args.saleGroup.trim() || "-"] as [string, string]]
      : []),
    ["Is Embroidery", formatPurchaseYesNo(args.purchaseInformation.IsEmbroidery)],
    ["Is Print", formatPurchaseYesNo(args.purchaseInformation.IsPrint)],
    ["Is Washing", formatPurchaseYesNo(args.purchaseInformation.IsWashing)],
  ];
  const documentRowsAfterRange: Array<[string, string]> = [
    ["Created By", createdByName],
  ];

  const mapRows = (rows: Array<[string, string, boolean?]>) =>
    rows
      .map(([label, value, labelRed]) => {
        const labelHtml = labelRed
          ? `<b style="color:#ef2b22;">${escapePurchaseCostingHtml(label)}</b>`
          : `<b>${escapePurchaseCostingHtml(label)}</b>`;
        return `<li>${labelHtml}: ${escapePurchaseCostingHtml(value)}</li>`;
      })
      .join("");

  const rowsHtml =
    mapRows(documentRowsBeforeRange) +
    rangeBlockHtml +
    mapRows(documentRowsAfterRange);

  return `
    <!DOCTYPE html PUBLIC "-//W3C//DTD XHTML 1.0 Transitional//EN" "http://www.w3.org/TR/xhtml1/DTD/xhtml1-transitional.dtd">
    <html xmlns="http://www.w3.org/1999/xhtml">
      <head>
        <meta http-equiv="Content-Type" content="text/html; charset=UTF-8" />
        <title>Notification from your request</title>
        <meta name="viewport" content="width=device-width, initial-scale=1.0"/>
      </head>
      <body>
        <div dir="LTR" link="#176093" alink="#176093" vlink="#176093" style="padding: 10px;background-color:#F0F0F0;color:#141414;">
          <table style="background-color: #BDED95;border: 1px solid #A5CAE4;border-radius: 5px;direction: LTR;" align="center" width="600">
            <tbody>
              <tr>
                <td style="background-color: #BDED95;padding: 5px 10px;border-bottom: 1px solid #A5CAE4;border-top-left-radius: 4px;border-top-right-radius: 4px;font-family: 'Trebuchet MS', Helvetica, Arial, sans-serif;font-size: 20px;line-height: 1.231;">
                  <a href="${escapePurchaseCostingHtml(appUrl)}"><span style="color: #176093; text-decoration:none"><b>GTAS PURCHASE COSTING</b></span></a>
                </td>
              </tr>
              <tr>
                <td style="background-color: #F9FEF6;padding: 1em;color: #141414;font-family: 'Trebuchet MS', Helvetica, Arial, sans-serif;font-size: 14px;line-height: 1.231;">
                  <h2 style="font-size: 14pt; font-weight: normal; margin: 10px 0;text-decoration: none">Dear <span style="color: #FF1800;"><b>${escapePurchaseCostingHtml(args.fullName)}</b></span>,</h2>
                  <h2 style="font-size: 14pt; font-weight: normal; margin: 10px 0">The GTAS PURCHASE COSTING has been requested with below:</h2>
                  <table cellpadding="10" width="100%" style="margin: 20px 0; background-color: #D6FADA; border-top: 1px solid #d7edfc;">
                    <tbody>
                      <tr>
                        <td>
                          <h3 style="font-size: 14pt; font-weight: normal; margin: 10px 0;color: #176093;"><b>Document Infomation:</b></h3>
                          <ul>
                            ${rowsHtml}
                          </ul>
                        </td>
                      </tr>
                    </tbody>
                  </table>
                  <hr style="height: 1px; margin: 10px 0; border: 0; color: #D7EDFC; background-color: #cecece">
                  You can access to <a href="${escapePurchaseCostingHtml(appUrl)}"><span style="color: #176093; text-decoration: none">GTAS PURCHASE COSTING</span></a> to view detail this request.
                  <br/>
                  Please do not reply to this email. If you have any question, please contact to manager.<br/>
                </td>
              </tr>
              <tr>
                <td style="background-color: #BDED95;padding: 5px 10px;border-top: 1px solid #D7EDFC;border-bottom-left-radius: 4px;border-bottom-right-radius: 4px;text-align: right;font-family: 'Trebuchet MS', Helvetica, Arial, sans-serif;font-size: 11px;line-height: 1.231;">
                  <a href="${escapePurchaseCostingHtml(teamUrl)}"><span style="color: #176093; text-decoration: none">PPJ Application Team</span></a>
                </td>
              </tr>
            </tbody>
          </table>
        </div>
      </body>
    </html>
  `.trim();
}

export function buildPurchaseCostingTemplateHtml(args: {
  templateKey: PurchaseRecipientTemplateKey;
  fullName: string;
  purchaseCosting: PurchaseCostingRecord;
  purchaseInformation: PurchaseInformationRecord;
  saleGroup?: string;
}): string {
  if (
    args.templateKey === "consumption" &&
    hasPurchaseConsumptionId(args.purchaseCosting)
  ) {
    return buildPurchaseConsumptionChangedTemplateHtml({
      fullName: args.fullName,
      purchaseCosting: args.purchaseCosting,
      purchaseInformation: args.purchaseInformation,
      saleGroup: args.saleGroup ?? "",
    });
  }

  return buildPurchaseCostingRequestTemplateHtml({
    fullName: args.fullName,
    purchaseCosting: args.purchaseCosting,
    purchaseInformation: args.purchaseInformation,
    saleGroup: args.saleGroup,
  });
}
