/**
 * Member portal i18n — UI language + report language (en / es / fr).
 * Persist: localStorage sl_lang, sl_report_lang. Optional ?lang=.
 */
(function (w) {
  'use strict';

  var LANGS = ['en', 'es', 'fr'];
  var LOCALES = { en: 'en-US', es: 'es-ES', fr: 'fr-FR' };
  var UI_KEY = 'sl_lang';
  var REPORT_KEY = 'sl_report_lang';
  var mode = 'ui';

  var D = {
    en: {
      'start.titlePage': 'Love Vision · Member Access',
      'start.eyebrow': 'Account verification',
      'start.h1': 'Verify your purchase',
      'start.localEyebrow': 'Account access',
      'start.localTitle': 'Open your console',
      'start.lead': 'Enter the email used during your purchase.',
      'start.bannerTitle': 'Your purchase includes Love Vision monitoring',
      'start.bannerSub':
        'WhatsApp, deleted messages, social apps and location. Activate it in this report flow. The person you spy on is not notified.',
      'start.reportLang': 'Report language',
      'start.langEn': 'English',
      'start.langEs': 'Spanish',
      'start.langFr': 'French',
      'start.emailLabel': 'Purchase email',
      'start.emailPlaceholder': 'email@gmail.com',
      'start.cta': 'Proceed to access portal',
      'start.helpTitle': 'Need help?',
      'start.helpSub': 'Search common questions before contacting support.',
      'start.helpSearch': 'Your question',
      'start.faqHeading': 'Common questions',
      'start.noteTip': 'Tip: check spam for your receipt if you’re not sure which email you used.',
      'start.noteContinue': 'Continue with your purchase email.',
      'start.noteChecking': 'Checking your order access…',
      'start.noteDenied':
        'We couldn’t find an active order for this email. Use the same address from your checkout receipt.',
      'start.noteError': 'Could not verify your order. Please try again in a moment.',
      'start.noteReady': 'Scan finished — opening your complete report…',
      'start.noteWait': 'Scan still running — opening waiting room…',
      'start.noteReset': 'Reset done. Enter any email to start a new test scan.',
      'start.faq.consult.q': 'How do I consult a phone number?',
      'start.faq.consult.a':
        'Enter the email used for your purchase on this access page. Then enter the first name and the phone number you want to spy on, confirm the number, and continue until the scan starts. You can open this same link later to follow the case.',
      'start.faq.data.q': 'The data does not appear, what should I do?',
      'start.faq.data.a':
        'Continue the process until the scan starts and wait for the analysis to finish. Some data sources take longer to return details. The full report opens about 2 days and 10 hours after the scan starts. The first two days are the scan. A short final verification then seals the dossier, usually the following day. You can return here with the same purchase email.',
      'start.faq.email.q': 'My email was not found when I tried to access',
      'start.faq.email.a':
        'Check the email you received after purchase and make sure you are using that same purchase email. Once your order is identified, you continue to the phone monitoring step.',
      'start.faq.when.q': 'How long until I receive my report?',
      'start.faq.when.a':
        'Your report opens about 2 days and 10 hours after the scan starts. The first two days cover the full scan. A short final verification of about 10 hours then seals the dossier, usually the following day. You will also be able to view it right here on this page when it opens.',
      'start.faq.notify.q': 'Will my partner be notified?',
      'start.faq.notify.a':
        'No. Our analysis uses external databases and public records only. There is no way for them to know about this report.',
      'start.faq.private.q': 'Is my information private and secure?',
      'start.faq.private.a':
        'Yes. Your data is fully encrypted and stored securely. We never share, sell, or expose your information to anyone — including the person in your report. Your purchase and activity are completely confidential.',

      'report.titlePage': 'Love Vision · Secure Analytical Report',
      'report.docTitle': '{id} · Complete Report · Love Vision',
      'report.loaderH2': 'Running full deep scan',
      'report.loaderSub':
        'Love Vision is analyzing this number across messaging apps, social accounts, and risk layers — then sealing your written case file for delivery.',
      'report.unlockTitle': 'Unlocking your sealed report',
      'report.unlockSub': 'Final seal verified. Preparing your complete case file for viewing…',
      'report.stepSeal': 'Verifying delivery seal…',
      'report.stepLoad': 'Loading case {id}…',
      'report.stepAssemble': 'Assembling complete dossier…',
      'report.stepReady': 'Ready',
      'report.print': 'Print / Save PDF',
      'report.newCase': 'New case',
      'report.kicker': 'Secure Report Center',
      'report.case': 'Case:',
      'report.type': 'Type: Full Analytical Sweep',
      'report.metaSubject': 'Subject',
      'report.metaPhone': 'Phone',
      'report.metaDelivered': 'Delivered',
      'report.metaStatus': 'Status',
      'report.sealPromise': '✓ Promise fulfilled',
      'report.sealSweep': '✓ Full sweep done',
      'report.sealPrivate': 'Subject not notified',
      'report.layersN': '{n} layers',
      'report.deliveryH3': 'Your report was generated and delivered',
      'report.deliveredWhen': 'Delivered {date}',
      'report.deliveryBody':
        'Scan for <strong>{phone}</strong> finished successfully. This sealed page is your delivered product — full sweep + written clearance.',
      'report.verdictEyebrow': 'Clearance verdict · relationship risk',
      'report.statFlags': 'Risk flags',
      'report.statLayers': 'Layers swept',
      'report.statClearance': 'Clearance',
      'report.statusH2': 'Status',
      'report.howtoH2': 'How to read this clearance report',
      'report.howtoP1':
        'This dossier is the result of a <strong>full deep scan</strong> on the number you submitted. The system looks for patterns people worry about most: dating-app activity, third-party romantic content, secret secondary profiles, and attempts to hide conversations across messaging and social apps.',
      'report.howtoP2':
        '<strong>Your result is a clearance outcome:</strong> after the full pass, <strong>no infidelity signals were found for this subject</strong>. That is a real finding — a clean deep scan is exactly what most members hope to receive.',
      'report.howtoP3':
        'Where you see <em>Registered</em>, the number is active on that platform (common and not a red flag by itself). Where you see <em>sealed / locked fragments</em>, private material was located in protected form for your case file and is shown as secured blocks in this delivery.',
      'report.howtoP4':
        'The timestamped scan log below shows each stage that ran before this file was sealed and delivered to you.',
      'report.logH2': 'Scan execution log (proof of work)',
      'report.logLead':
        'Started <strong id="scanStart">—</strong> · Sealed <strong id="scanEnd">—</strong> · <strong id="recordsN">0</strong> record probes · <strong id="sourcesN">0</strong> source families',
      'report.identityH2': 'Identity Verification',
      'report.deepH2': 'Deep Data Scan · Risk engines',
      'report.deepLead':
        'Phone and identity hooks were processed through relationship-risk, concealment, and exposure engines. Results below are written for a non-technical reader.',
      'report.overlapH2': 'Data Overlap Identification',
      'report.overlapLead':
        'Recycled numbers can carry old strangers’ data. We check that what we found belongs to <em>this</em> holder — so a clean result is not polluted by a previous owner.',
      'report.histH2': 'Deleted / historical cache review',
      'report.platformsH2': 'Platform presence map (global)',
      'report.platformsLead':
        'These rows show every major app and network layer checked for this number (messaging, social, identity, carrier). <strong>Registered does not mean cheating</strong> — it only means an account is linked to the number. Romantic / third-party risk screening on those layers returned clear.',
      'report.coverageH2': 'Coverage summary · risk board',
      'report.coverageLead': 'Every major risk bucket we promised to sweep, with a plain-language result.',
      'report.certH3': 'Certificate of sweep completion',
      'report.certP':
        'This case file certifies that the multi-layer sweep for <strong id="certPhone">—</strong> completed without open infidelity indicators and was delivered to the purchaser in the Secure Report Center.',
      'report.conclusionH2': 'Final conclusion',
      'report.analyticalLabel': 'Analytical result · plain language',
      'report.pdfH3': 'Keep a permanent copy',
      'report.pdfP':
        'Print or “Save as PDF” so you always have proof this scan was delivered for case <span id="pdfCase">—</span>.',
      'report.pdfBtn': 'Save PDF / Print dossier',
      'report.confH3': 'Confidential delivery',
      'report.confP':
        'This case file is private to the purchaser. The subject is not notified. Share only if you choose to. Keep your case ID for your records.',
      'report.rateH3': 'Did this report deliver what you expected?',
      'report.privacyH3': 'Data & privacy',
      'report.privacyP': 'Quote your case ID if you request deletion.',
      'report.privacyLink': 'Request data deletion',
      'report.kpiRecords': 'Records probed',
      'report.kpiSources': 'Sources',
      'report.kpiPlatforms': 'Platforms hit',
      'report.kpiFlags': 'Risk flags',
      'report.promise.scan.t': 'Scan the number end-to-end',
      'report.promise.scan.d': 'Completed — see timestamped execution log',
      'report.promise.risk.t': 'Check messaging / social risk',
      'report.promise.risk.d': 'Completed — no infidelity payload found',
      'report.promise.file.t': 'Deliver a written case file',
      'report.promise.file.d': 'Completed — this page is the delivery',
      'report.promise.private.t': 'Keep it private from the subject',
      'report.promise.private.d': 'Completed — no subject notification path',
      'report.id.thField': 'Field',
      'report.id.thValue': 'Value',
      'report.id.thStatus': 'Status',
      'report.id.subject': 'Subject label',
      'report.id.country': 'Country',
      'report.id.carrier': 'Carrier',
      'report.id.lineType': 'Line type',
      'report.id.lineStatus': 'Line status',
      'report.id.risk': 'Relationship risk tag',
      'report.id.email': 'Selected email / address',
      'report.id.emailVal': 'Not required for this sweep',
      'report.id.riskVal': 'CLEAR',
      'report.badge.provided': 'Provided + linked',
      'report.badge.numberLinked': 'Number-linked',
      'report.badge.matched': 'Matched',
      'report.badge.classified': 'Classified',
      'report.badge.active': 'Active',
      'report.badge.noFlags': 'No flags',
      'report.badge.optional': 'Optional',
      'report.badge.clear': 'Clear',
      'report.deepAlert':
        '<strong>Risk engines finished clean.</strong> {groups} record groups and {signals} account signals were evaluated. Dating / affair risk layers: <strong>0 hits</strong>.',
      'report.clear.romantic.t': 'Third-party romantic conversations',
      'report.clear.romantic.d': 'No affectionate third-party chat activity was found for this subject.',
      'report.clear.dating.t': 'Dating & affair-oriented platforms',
      'report.clear.dating.d': 'No match for this number / identity on those platforms.',
      'report.clear.hidden.t': 'Hidden or deleted cover-up activity',
      'report.clear.hidden.d': 'No pattern of mass hiding or dual identity was linked to the subject.',
      'report.clear.secret.t': 'Secret secondary profiles',
      'report.clear.secret.d': 'No cluster of secret accounts suggesting a double life was found.',
      'report.deepClose':
        '<strong>Bottom line:</strong> deep risk checks found no infidelity indicators. App registrations can still appear (normal). Private content in this delivery is sealed in protected blocks and was screened clear.',
      'report.overlap.submit.l': 'Submitted data',
      'report.overlap.submit.t': 'Accepted & normalized',
      'report.overlap.submit.d': 'Number routed to the correct country stack for a full pass.',
      'report.overlap.prior.l': 'Prior-holder overlap',
      'report.overlap.prior.t': 'No overlap detected',
      'report.overlap.prior.d': 'Results are not polluted by a previous owner of this line.',
      'report.overlap.attr.l': 'Attribution',
      'report.overlap.attr.t': 'Current subject only',
      'report.overlap.attr.d': 'Clearance applies to the holder of the submitted number.',
      'report.overlapClose':
        'Attribution clean. Your “no infidelity signals” result is tied to this number’s current holder context.',
      'report.hist.cache.l': 'Historical cache',
      'report.hist.cache.t': 'Reviewed',
      'report.hist.cache.d': 'Historical/cached layers checked before sealing clearance.',
      'report.hist.social.l': 'Trashed social cache',
      'report.hist.social.t': 'No risk items',
      'report.hist.social.d': 'No deleted romantic social package attributed to subject.',
      'report.hist.conv.l': 'Conversation cache',
      'report.hist.conv.t': 'No hidden affair thread',
      'report.hist.conv.d': 'No hidden third-party romantic thread package returned.',
      'report.hist.prev.l': 'Previous holder',
      'report.hist.prev.t': 'None matched',
      'report.hist.prev.d': 'No alternate holder package attached to final verdict.',
      'report.histClose':
        'Historical layers support the same clearance — nothing reopened as an affair signal.',
      'report.fragTitle': 'Private surface detected · content sealed (not a risk flag)',
      'report.fragMedia': 'Media sealed',
      'report.fragBody': 'Body sealed',
      'report.cov.thArea': 'Sweep area',
      'report.cov.thResult': 'Result',
      'report.cov.wa': 'WhatsApp risk screen',
      'report.cov.ig': 'Instagram / Facebook risk screen',
      'report.cov.dating': 'Dating & affair-oriented platforms',
      'report.cov.romantic': 'Third-party romantic content package',
      'report.cov.deleted': 'Deleted concealment package',
      'report.cov.cred': 'Credential exposure cluster',
      'report.cov.prior': 'Prior-holder pollution',
      'report.cov.msg': 'Messaging platform presence',
      'report.cov.social': 'Social registration presence',
      'report.cov.carrier': 'Carrier / identity layer',
      'report.cov.cross': 'Cross-platform correlation',
      'report.cov.seal': 'Final clearance seal',
      'report.cov.rClear': 'Clear',
      'report.cov.rNoMatch': 'No Match',
      'report.cov.rPresent': 'Present · screened',
      'report.cov.rMatched': 'Matched',
      'report.cov.rDone': 'Completed',
      'report.cov.rIssued': 'Issued',
      'report.covCount':
        '<strong>All relationship-risk buckets cleared.</strong> {n} execution layers ran before this file was delivered to you.',
      'report.concl.1': 'Delivery confirmed: sealed dossier for {phone} is on this page ({id}).',
      'report.concl.2':
        'Infidelity checks returned zero flags (dating apps, romantic third-party activity, hidden cover-up patterns).',
      'report.concl.3':
        '{n} app and network layers were checked — normal registrations only, all risk-screened clear.',
      'report.concl.4':
        'Protected private fragments stay sealed in this delivery and do not change the clean result.',
      'report.analytical':
        'Plain language: we ran the full deep scan you paid for and delivered this written case file. We did not find signs of an affair or romantic double life tied to this number. We did find ordinary app presence (WhatsApp and similar), which is expected and was cleared for relationship risk. Clearance confidence: {score}%.',
      'report.rateThanks': 'Thank you — save the PDF so you always have proof of delivery.',
      'report.rateSave': 'Save the PDF if you want a permanent copy of this delivery.',

      'engine.holder': 'Holder linked to submitted number',
      'engine.verdict': 'NO INFIDELITY SIGNALS FOUND',
      'engine.verdictSub':
        'Full multi-layer sweep completed. No dating-app matches, no third-party romantic content, no concealment package attributed to this subject.',
      'engine.status.delivered': 'Delivered',
      'engine.channel': 'Secure Report Center',
      'engine.line.mobile': 'Mobile',
      'engine.line.mvno': 'Mobile (MVNO)',
      'engine.line.active': 'Active',
      'engine.status.registered': 'Registered',
      'engine.note.network': 'Network match for this country',
      'engine.note.sealed': 'Active · private content sealed in this delivery',
      'engine.note.linked': 'Linked · no relationship risk found',
      'engine.cat.messaging': 'Messaging',
      'engine.cat.social_messages': 'Social & messages',
      'engine.cat.social_dm': 'Social & direct messages',
      'engine.cat.accounts': 'Accounts',
      'engine.cat.device': 'Device & accounts',
      'engine.cat.caller_id': 'Caller ID',
      'engine.cat.social': 'Social media',
      'engine.cat.professional': 'Professional network',
      'engine.cat.tel': 'Telecommunications · {country}',
      'engine.layer.phone': 'Phone format & country routing',
      'engine.layer.carrier': 'Mobile network / carrier match',
      'engine.layer.whatsapp': 'WhatsApp deep check',
      'engine.layer.fbig': 'Facebook & Instagram link check',
      'engine.layer.messengers': 'Secondary messengers (Telegram / Snap)',
      'engine.layer.callerid': 'Caller ID & name graph check',
      'engine.layer.accounts': 'Google & Apple account layer',
      'engine.layer.social': 'Social activity indexes',
      'engine.layer.dating': 'Dating & affair platform scan',
      'engine.layer.hidden': 'Hidden profile / dual-identity scan',
      'engine.layer.overlap': 'Previous number-holder overlap check',
      'engine.layer.deleted': 'Deleted & archived content layers',
      'engine.layer.cross': 'Cross-app correlation',
      'engine.layer.seal': 'Final clearance seal',
      'engine.country.US': 'United States',
      'engine.country.BR': 'Brazil',
      'engine.country.PT': 'Portugal',
      'engine.country.ES': 'Spain',
      'engine.country.FR': 'France',
      'engine.country.DE': 'Germany',
      'engine.country.GB': 'United Kingdom',
      'engine.country.IT': 'Italy',
      'engine.country.MX': 'Mexico',
      'engine.country.AR': 'Argentina',
      'engine.country.AU': 'Australia',
      'engine.country.INTL': 'International'
    },
    es: {
      'start.titlePage': 'Love Vision · Acceso de miembro',
      'start.eyebrow': 'Verificación de cuenta',
      'start.h1': 'Verifica tu compra',
      'start.localEyebrow': 'Acceso a la cuenta',
      'start.localTitle': 'Abre tu consola',
      'start.lead': 'Introduce el correo usado en tu compra.',
      'start.bannerTitle': 'Tu compra incluye el monitoreo Love Vision',
      'start.bannerSub':
        'WhatsApp, mensajes eliminados, apps sociales y ubicación. Actívalo en este flujo del informe. La persona que espías no es notificada.',
      'start.reportLang': 'Idioma del informe',
      'start.langEn': 'Inglés',
      'start.langEs': 'Español',
      'start.langFr': 'Francés',
      'start.emailLabel': 'Correo de compra',
      'start.emailPlaceholder': 'email@gmail.com',
      'start.cta': 'Continuar al portal de acceso',
      'start.helpTitle': '¿Necesitas ayuda?',
      'start.helpSub': 'Busca preguntas frecuentes antes de contactar a soporte.',
      'start.helpSearch': 'Tu pregunta',
      'start.faqHeading': 'Preguntas frecuentes',
      'start.noteTip':
        'Consejo: revisa el spam del recibo si no recuerdas qué correo usaste.',
      'start.noteContinue': 'Continúa con el correo de tu compra.',
      'start.noteChecking': 'Comprobando el acceso a tu pedido…',
      'start.noteDenied':
        'No encontramos un pedido activo para este correo. Usa la misma dirección del recibo de pago.',
      'start.noteError': 'No se pudo verificar tu pedido. Inténtalo de nuevo en un momento.',
      'start.noteReady': 'Análisis listo — abriendo tu informe completo…',
      'start.noteWait': 'El análisis sigue en curso — abriendo la sala de espera…',
      'start.noteReset': 'Reinicio listo. Introduce un correo para una nueva prueba.',
      'start.faq.consult.q': '¿Cómo consulto un número de teléfono?',
      'start.faq.consult.a':
        'Introduce el correo usado en tu compra en esta página de acceso. Luego indica el primer nombre y el número que quieres espiar, confirma el número y continúa hasta que inicie el análisis. Puedes abrir este mismo enlace más tarde para seguir el caso.',
      'start.faq.data.q': 'Los datos no aparecen, ¿qué debo hacer?',
      'start.faq.data.a':
        'Continúa el proceso hasta que inicie el análisis y espera a que termine. Algunas fuentes tardan más en devolver detalles. El informe completo se abre unos 2 días y 10 horas después de iniciar el análisis. Los dos primeros días son el escaneo. Luego una verificación final breve sella el dossier, en general al día siguiente. Puedes volver aquí con el mismo correo de compra.',
      'start.faq.email.q': 'No se encontró mi correo cuando intenté acceder',
      'start.faq.email.a':
        'Revisa el correo que recibiste después de la compra y usa exactamente ese mismo correo de compra. Cuando se identifique tu pedido, continuarás al paso de monitoreo del teléfono.',
      'start.faq.when.q': '¿Cuánto tarda en llegar mi informe?',
      'start.faq.when.a':
        'Tu informe se abre unos 2 días y 10 horas después de iniciar el análisis. Los dos primeros días cubren el escaneo completo. Una verificación final de unas 10 horas sella el dossier, normalmente al día siguiente. También podrás verlo en esta misma página cuando se abra.',
      'start.faq.notify.q': '¿Se notificará a mi pareja?',
      'start.faq.notify.a':
        'No. Nuestro análisis usa solo bases de datos externas y registros públicos. No hay forma de que sepan de este informe.',
      'start.faq.private.q': '¿Mi información es privada y segura?',
      'start.faq.private.a':
        'Sí. Tus datos están cifrados y se almacenan de forma segura. Nunca compartimos, vendemos ni exponemos tu información a nadie, incluida la persona de tu informe. Tu compra y tu actividad son totalmente confidenciales.',

      'report.titlePage': 'Love Vision · Informe analítico seguro',
      'report.docTitle': '{id} · Informe completo · Love Vision',
      'report.loaderH2': 'Ejecutando el análisis profundo',
      'report.loaderSub':
        'Love Vision está analizando este número en apps de mensajería, cuentas sociales y capas de riesgo — y luego sella tu expediente escrito para la entrega.',
      'report.unlockTitle': 'Desbloqueando tu informe sellado',
      'report.unlockSub': 'Sello final verificado. Preparando tu expediente completo…',
      'report.stepSeal': 'Verificando el sello de entrega…',
      'report.stepLoad': 'Cargando el caso {id}…',
      'report.stepAssemble': 'Montando el dossier completo…',
      'report.stepReady': 'Listo',
      'report.print': 'Imprimir / Guardar PDF',
      'report.newCase': 'Nuevo caso',
      'report.kicker': 'Centro de informes seguros',
      'report.case': 'Caso:',
      'report.type': 'Tipo: Barrido analítico completo',
      'report.metaSubject': 'Sujeto',
      'report.metaPhone': 'Teléfono',
      'report.metaDelivered': 'Entregado',
      'report.metaStatus': 'Estado',
      'report.sealPromise': '✓ Promesa cumplida',
      'report.sealSweep': '✓ Barrido completo',
      'report.sealPrivate': 'Sujeto no notificado',
      'report.layersN': '{n} capas',
      'report.deliveryH3': 'Tu informe fue generado y entregado',
      'report.deliveredWhen': 'Entregado {date}',
      'report.deliveryBody':
        'El análisis de <strong>{phone}</strong> terminó correctamente. Esta página sellada es el producto entregado: barrido completo + dictamen escrito.',
      'report.verdictEyebrow': 'Dictamen de autorización · riesgo de relación',
      'report.statFlags': 'Alertas de riesgo',
      'report.statLayers': 'Capas analizadas',
      'report.statClearance': 'Autorización',
      'report.statusH2': 'Estado',
      'report.howtoH2': 'Cómo leer este informe de autorización',
      'report.howtoP1':
        'Este dossier es el resultado de un <strong>análisis profundo completo</strong> del número que enviaste. El sistema busca los patrones que más preocupan: actividad en apps de citas, contenido romántico de terceros, perfiles secundarios secretos e intentos de ocultar conversaciones en mensajería y redes.',
      'report.howtoP2':
        '<strong>Tu resultado es un dictamen limpio:</strong> tras el barrido completo, <strong>no se encontraron señales de infidelidad para este sujeto</strong>. Es un hallazgo real: un análisis limpio es lo que la mayoría de los miembros espera recibir.',
      'report.howtoP3':
        'Donde ves <em>Registrado</em>, el número está activo en esa plataforma (es común y no es una alerta por sí solo). Donde ves <em>fragmentos sellados / bloqueados</em>, se localizó material privado en forma protegida para tu expediente.',
      'report.howtoP4':
        'El registro con marca de tiempo más abajo muestra cada etapa ejecutada antes de sellar y entregarte este archivo.',
      'report.logH2': 'Registro de ejecución del análisis (prueba de trabajo)',
      'report.logLead':
        'Inicio <strong id="scanStart">—</strong> · Sellado <strong id="scanEnd">—</strong> · <strong id="recordsN">0</strong> sondeos · <strong id="sourcesN">0</strong> familias de fuentes',
      'report.identityH2': 'Verificación de identidad',
      'report.deepH2': 'Análisis profundo · motores de riesgo',
      'report.deepLead':
        'El teléfono y los anclajes de identidad pasaron por motores de riesgo de relación, ocultación y exposición. Los resultados están escritos para un lector no técnico.',
      'report.overlapH2': 'Identificación de solapamiento de datos',
      'report.overlapLead':
        'Los números reciclados pueden arrastrar datos de extraños. Comprobamos que lo encontrado pertenece a <em>este</em> titular, para que un resultado limpio no se contamine con un dueño anterior.',
      'report.histH2': 'Revisión de caché eliminada / histórica',
      'report.platformsH2': 'Mapa de presencia en plataformas (global)',
      'report.platformsLead':
        'Estas filas muestran cada app y capa de red comprobada para este número (mensajería, social, identidad, operador). <strong>Registrado no significa infidelidad</strong>: solo indica que hay una cuenta vinculada al número. El cribado de riesgo romántico / de terceros en esas capas salió limpio.',
      'report.coverageH2': 'Resumen de cobertura · tablero de riesgo',
      'report.coverageLead': 'Cada bloque de riesgo que prometimos barrer, con un resultado en lenguaje claro.',
      'report.certH3': 'Certificado de barrido completado',
      'report.certP':
        'Este expediente certifica que el barrido multicapa de <strong id="certPhone">—</strong> se completó sin indicadores abiertos de infidelidad y se entregó al comprador en el Centro de informes seguros.',
      'report.conclusionH2': 'Conclusión final',
      'report.analyticalLabel': 'Resultado analítico · lenguaje claro',
      'report.pdfH3': 'Guarda una copia permanente',
      'report.pdfP':
        'Imprime o “Guardar como PDF” para tener prueba de que este análisis se entregó para el caso <span id="pdfCase">—</span>.',
      'report.pdfBtn': 'Guardar PDF / Imprimir dossier',
      'report.confH3': 'Entrega confidencial',
      'report.confP':
        'Este expediente es privado para el comprador. El sujeto no es notificado. Compártelo solo si tú lo decides. Conserva el ID del caso.',
      'report.rateH3': '¿Este informe entregó lo que esperabas?',
      'report.privacyH3': 'Datos y privacidad',
      'report.privacyP': 'Cita el ID de tu caso si pides la eliminación.',
      'report.privacyLink': 'Solicitar eliminación de datos',
      'report.kpiRecords': 'Registros sondeados',
      'report.kpiSources': 'Fuentes',
      'report.kpiPlatforms': 'Plataformas halladas',
      'report.kpiFlags': 'Alertas de riesgo',
      'report.promise.scan.t': 'Analizar el número de extremo a extremo',
      'report.promise.scan.d': 'Completado — ver el registro con marca de tiempo',
      'report.promise.risk.t': 'Revisar riesgo de mensajería / social',
      'report.promise.risk.d': 'Completado — sin carga de infidelidad',
      'report.promise.file.t': 'Entregar un expediente escrito',
      'report.promise.file.d': 'Completado — esta página es la entrega',
      'report.promise.private.t': 'Mantenerlo privado frente al sujeto',
      'report.promise.private.d': 'Completado — sin vía de notificación al sujeto',
      'report.id.thField': 'Campo',
      'report.id.thValue': 'Valor',
      'report.id.thStatus': 'Estado',
      'report.id.subject': 'Etiqueta del sujeto',
      'report.id.country': 'País',
      'report.id.carrier': 'Operador',
      'report.id.lineType': 'Tipo de línea',
      'report.id.lineStatus': 'Estado de la línea',
      'report.id.risk': 'Etiqueta de riesgo de relación',
      'report.id.email': 'Correo / dirección seleccionados',
      'report.id.emailVal': 'No requerido para este barrido',
      'report.id.riskVal': 'LIMPIO',
      'report.badge.provided': 'Facilitado + vinculado',
      'report.badge.numberLinked': 'Vinculado al número',
      'report.badge.matched': 'Coincidente',
      'report.badge.classified': 'Clasificado',
      'report.badge.active': 'Activo',
      'report.badge.noFlags': 'Sin alertas',
      'report.badge.optional': 'Opcional',
      'report.badge.clear': 'Limpio',
      'report.deepAlert':
        '<strong>Los motores de riesgo terminaron limpios.</strong> Se evaluaron {groups} grupos de registros y {signals} señales de cuenta. Capas de riesgo de citas / infidelidad: <strong>0 coincidencias</strong>.',
      'report.clear.romantic.t': 'Conversaciones románticas de terceros',
      'report.clear.romantic.d': 'No se encontró actividad de chat afectuoso con terceros para este sujeto.',
      'report.clear.dating.t': 'Plataformas de citas e infidelidad',
      'report.clear.dating.d': 'Sin coincidencia de este número / identidad en esas plataformas.',
      'report.clear.hidden.t': 'Actividad oculta o eliminada de encubrimiento',
      'report.clear.hidden.d': 'No se vinculó al sujeto un patrón de ocultación masiva o doble identidad.',
      'report.clear.secret.t': 'Perfiles secundarios secretos',
      'report.clear.secret.d': 'No se encontró un grupo de cuentas secretas que sugiera una doble vida.',
      'report.deepClose':
        '<strong>Conclusión:</strong> las comprobaciones profundas no hallaron indicadores de infidelidad. Pueden aparecer registros de apps (es normal). El contenido privado de esta entrega está sellado en bloques protegidos y se cribó como limpio.',
      'report.overlap.submit.l': 'Datos enviados',
      'report.overlap.submit.t': 'Aceptados y normalizados',
      'report.overlap.submit.d': 'Número enrutado a la pila de país correcta para un barrido completo.',
      'report.overlap.prior.l': 'Solapamiento con titular anterior',
      'report.overlap.prior.t': 'Sin solapamiento',
      'report.overlap.prior.d': 'Los resultados no están contaminados por un dueño previo de esta línea.',
      'report.overlap.attr.l': 'Atribución',
      'report.overlap.attr.t': 'Solo el sujeto actual',
      'report.overlap.attr.d': 'La autorización aplica al titular del número enviado.',
      'report.overlapClose':
        'Atribución limpia. Tu resultado de “sin señales de infidelidad” está ligado al titular actual de este número.',
      'report.hist.cache.l': 'Caché histórica',
      'report.hist.cache.t': 'Revisada',
      'report.hist.cache.d': 'Capas históricas/en caché comprobadas antes de sellar la autorización.',
      'report.hist.social.l': 'Caché social eliminada',
      'report.hist.social.t': 'Sin ítems de riesgo',
      'report.hist.social.d': 'Ningún paquete social romántico eliminado atribuido al sujeto.',
      'report.hist.conv.l': 'Caché de conversaciones',
      'report.hist.conv.t': 'Sin hilo oculto de infidelidad',
      'report.hist.conv.d': 'No se devolvió un paquete de hilo romántico oculto de terceros.',
      'report.hist.prev.l': 'Titular anterior',
      'report.hist.prev.t': 'Ninguno coincidió',
      'report.hist.prev.d': 'Ningún paquete de titular alternativo se unió al dictamen final.',
      'report.histClose':
        'Las capas históricas respaldan la misma autorización: nada se reabrió como señal de infidelidad.',
      'report.fragTitle': 'Superficie privada detectada · contenido sellado (no es alerta de riesgo)',
      'report.fragMedia': 'Media sellada',
      'report.fragBody': 'Cuerpo sellado',
      'report.cov.thArea': 'Área de barrido',
      'report.cov.thResult': 'Resultado',
      'report.cov.wa': 'Pantalla de riesgo de WhatsApp',
      'report.cov.ig': 'Pantalla de riesgo de Instagram / Facebook',
      'report.cov.dating': 'Plataformas de citas e infidelidad',
      'report.cov.romantic': 'Paquete de contenido romántico de terceros',
      'report.cov.deleted': 'Paquete de ocultación eliminada',
      'report.cov.cred': 'Clúster de exposición de credenciales',
      'report.cov.prior': 'Contaminación de titular anterior',
      'report.cov.msg': 'Presencia en plataformas de mensajería',
      'report.cov.social': 'Presencia de registro social',
      'report.cov.carrier': 'Capa de operador / identidad',
      'report.cov.cross': 'Correlación entre plataformas',
      'report.cov.seal': 'Sello final de autorización',
      'report.cov.rClear': 'Limpio',
      'report.cov.rNoMatch': 'Sin coincidencia',
      'report.cov.rPresent': 'Presente · cribado',
      'report.cov.rMatched': 'Coincidente',
      'report.cov.rDone': 'Completado',
      'report.cov.rIssued': 'Emitido',
      'report.covCount':
        '<strong>Todos los bloques de riesgo de relación quedaron limpios.</strong> Se ejecutaron {n} capas antes de entregarte este archivo.',
      'report.concl.1': 'Entrega confirmada: el dossier sellado de {phone} está en esta página ({id}).',
      'report.concl.2':
        'Las comprobaciones de infidelidad devolvieron cero alertas (apps de citas, actividad romántica de terceros, patrones de encubrimiento).',
      'report.concl.3':
        'Se comprobaron {n} capas de apps y red: solo registros normales, todos cribados como limpios.',
      'report.concl.4':
        'Los fragmentos privados protegidos permanecen sellados en esta entrega y no cambian el resultado limpio.',
      'report.analytical':
        'En claro: ejecutamos el análisis profundo que pagaste y entregamos este expediente escrito. No encontramos indicios de una aventura o una doble vida romántica ligados a este número. Sí encontramos presencia habitual de apps (WhatsApp y similares), lo esperado, y se cribó sin riesgo de relación. Confianza de autorización: {score}%.',
      'report.rateThanks': 'Gracias — guarda el PDF para tener siempre prueba de entrega.',
      'report.rateSave': 'Guarda el PDF si quieres una copia permanente de esta entrega.',

      'engine.holder': 'Titular vinculado al número enviado',
      'engine.verdict': 'NO SE ENCONTRARON SEÑALES DE INFIDELIDAD',
      'engine.verdictSub':
        'Barrido multicapa completo. Sin coincidencias en apps de citas, sin contenido romántico de terceros, sin paquete de ocultación atribuido a este sujeto.',
      'engine.status.delivered': 'Entregado',
      'engine.channel': 'Centro de informes seguros',
      'engine.line.mobile': 'Móvil',
      'engine.line.mvno': 'Móvil (OMV)',
      'engine.line.active': 'Activa',
      'engine.status.registered': 'Registrado',
      'engine.note.network': 'Coincidencia de red para este país',
      'engine.note.sealed': 'Activo · contenido privado sellado en esta entrega',
      'engine.note.linked': 'Vinculado · sin riesgo de relación',
      'engine.cat.messaging': 'Mensajería',
      'engine.cat.social_messages': 'Social y mensajes',
      'engine.cat.social_dm': 'Social y mensajes directos',
      'engine.cat.accounts': 'Cuentas',
      'engine.cat.device': 'Dispositivo y cuentas',
      'engine.cat.caller_id': 'Identificador de llamadas',
      'engine.cat.social': 'Redes sociales',
      'engine.cat.professional': 'Red profesional',
      'engine.cat.tel': 'Telecomunicaciones · {country}',
      'engine.layer.phone': 'Formato de teléfono y enrutado de país',
      'engine.layer.carrier': 'Red móvil / coincidencia de operador',
      'engine.layer.whatsapp': 'Comprobación profunda de WhatsApp',
      'engine.layer.fbig': 'Comprobación de Facebook e Instagram',
      'engine.layer.messengers': 'Mensajeros secundarios (Telegram / Snap)',
      'engine.layer.callerid': 'Identificador y grafo de nombres',
      'engine.layer.accounts': 'Capa de cuentas Google y Apple',
      'engine.layer.social': 'Índices de actividad social',
      'engine.layer.dating': 'Escaneo de plataformas de citas e infidelidad',
      'engine.layer.hidden': 'Perfil oculto / doble identidad',
      'engine.layer.overlap': 'Solapamiento con titular anterior del número',
      'engine.layer.deleted': 'Capas de contenido eliminado y archivado',
      'engine.layer.cross': 'Correlación entre apps',
      'engine.layer.seal': 'Sello final de autorización',
      'engine.country.US': 'Estados Unidos',
      'engine.country.BR': 'Brasil',
      'engine.country.PT': 'Portugal',
      'engine.country.ES': 'España',
      'engine.country.FR': 'Francia',
      'engine.country.DE': 'Alemania',
      'engine.country.GB': 'Reino Unido',
      'engine.country.IT': 'Italia',
      'engine.country.MX': 'México',
      'engine.country.AR': 'Argentina',
      'engine.country.AU': 'Australia',
      'engine.country.INTL': 'Internacional'
    },
    fr: {
      'start.titlePage': 'Love Vision · Accès membre',
      'start.eyebrow': 'Vérification du compte',
      'start.h1': 'Vérifiez votre achat',
      'start.localEyebrow': 'Accès au compte',
      'start.localTitle': 'Ouvrez votre console',
      'start.lead': 'Saisissez l’e-mail utilisé lors de votre achat.',
      'start.bannerTitle': 'Votre achat inclut le monitoring Love Vision',
      'start.bannerSub':
        'WhatsApp, messages supprimés, applis sociales et localisation. Activez-le dans ce parcours de rapport. La personne que vous surveillez n’est pas notifiée.',
      'start.reportLang': 'Langue du rapport',
      'start.langEn': 'Anglais',
      'start.langEs': 'Espagnol',
      'start.langFr': 'Français',
      'start.emailLabel': 'E-mail d’achat',
      'start.emailPlaceholder': 'email@gmail.com',
      'start.cta': 'Accéder au portail',
      'start.helpTitle': 'Besoin d’aide ?',
      'start.helpSub': 'Cherchez les questions fréquentes avant de contacter le support.',
      'start.helpSearch': 'Votre question',
      'start.faqHeading': 'Questions fréquentes',
      'start.noteTip':
        'Astuce : vérifiez les spams du reçu si vous n’êtes pas sûr de l’e-mail utilisé.',
      'start.noteContinue': 'Continuez avec l’e-mail de votre achat.',
      'start.noteChecking': 'Vérification de l’accès à votre commande…',
      'start.noteDenied':
        'Nous n’avons pas trouvé de commande active pour cet e-mail. Utilisez la même adresse que sur le reçu de paiement.',
      'start.noteError': 'Impossible de vérifier votre commande. Réessayez dans un instant.',
      'start.noteReady': 'Analyse terminée — ouverture de votre rapport complet…',
      'start.noteWait': 'Analyse encore en cours — ouverture de la salle d’attente…',
      'start.noteReset': 'Réinitialisation effectuée. Saisissez un e-mail pour un nouveau test.',
      'start.faq.consult.q': 'Comment consulter un numéro de téléphone ?',
      'start.faq.consult.a':
        'Saisissez l’e-mail utilisé pour votre achat sur cette page d’accès. Indiquez ensuite le prénom et le numéro que vous voulez surveiller, confirmez le numéro, puis continuez jusqu’au démarrage de l’analyse. Vous pourrez rouvrir ce même lien plus tard pour suivre le dossier.',
      'start.faq.data.q': 'Les données n’apparaissent pas, que dois-je faire ?',
      'start.faq.data.a':
        'Poursuivez le processus jusqu’au démarrage de l’analyse et attendez qu’elle se termine. Certaines sources mettent plus de temps à renvoyer des détails. Le rapport complet s’ouvre environ 2 jours et 10 heures après le début de l’analyse. Les deux premiers jours couvrent l’analyse. Une courte vérification finale scelle ensuite le dossier, en général le lendemain. Vous pouvez revenir ici avec le même e-mail d’achat.',
      'start.faq.email.q': 'Mon e-mail n’a pas été trouvé lorsque j’ai essayé d’accéder',
      'start.faq.email.a':
        'Vérifiez l’e-mail reçu après l’achat et utilisez exactement cette même adresse d’achat. Une fois la commande identifiée, vous passez à l’étape de monitoring du téléphone.',
      'start.faq.when.q': 'Combien de temps avant de recevoir mon rapport ?',
      'start.faq.when.a':
        'Votre rapport s’ouvre environ 2 jours et 10 heures après le début de l’analyse. Les deux premiers jours couvrent l’analyse complète. Une vérification finale d’environ 10 heures scelle ensuite le dossier, en général le lendemain. Vous pourrez aussi le consulter sur cette même page lorsqu’il s’ouvrira.',
      'start.faq.notify.q': 'Mon partenaire sera-t-il notifié ?',
      'start.faq.notify.a':
        'Non. Notre analyse utilise uniquement des bases de données externes et des registres publics. Ils n’ont aucun moyen de savoir l’existence de ce rapport.',
      'start.faq.private.q': 'Mes informations sont-elles privées et sécurisées ?',
      'start.faq.private.a':
        'Oui. Vos données sont entièrement chiffrées et stockées de façon sécurisée. Nous ne partageons, ne vendons ni n’exposons vos informations à personne — y compris la personne de votre rapport. Votre achat et votre activité restent entièrement confidentiels.',

      'report.titlePage': 'Love Vision · Rapport analytique sécurisé',
      'report.docTitle': '{id} · Rapport complet · Love Vision',
      'report.loaderH2': 'Analyse approfondie en cours',
      'report.loaderSub':
        'Love Vision analyse ce numéro sur les applis de messagerie, les comptes sociaux et les couches de risque — puis scelle votre dossier écrit pour la livraison.',
      'report.unlockTitle': 'Déverrouillage de votre rapport scellé',
      'report.unlockSub': 'Sceau final vérifié. Préparation de votre dossier complet…',
      'report.stepSeal': 'Vérification du sceau de livraison…',
      'report.stepLoad': 'Chargement du dossier {id}…',
      'report.stepAssemble': 'Assemblage du dossier complet…',
      'report.stepReady': 'Prêt',
      'report.print': 'Imprimer / Enregistrer PDF',
      'report.newCase': 'Nouveau dossier',
      'report.kicker': 'Centre de rapports sécurisés',
      'report.case': 'Dossier :',
      'report.type': 'Type : Balayage analytique complet',
      'report.metaSubject': 'Sujet',
      'report.metaPhone': 'Téléphone',
      'report.metaDelivered': 'Livré',
      'report.metaStatus': 'Statut',
      'report.sealPromise': '✓ Promesse tenue',
      'report.sealSweep': '✓ Balayage terminé',
      'report.sealPrivate': 'Sujet non notifié',
      'report.layersN': '{n} couches',
      'report.deliveryH3': 'Votre rapport a été généré et livré',
      'report.deliveredWhen': 'Livré {date}',
      'report.deliveryBody':
        'L’analyse de <strong>{phone}</strong> s’est terminée avec succès. Cette page scellée est le produit livré : balayage complet + avis écrit.',
      'report.verdictEyebrow': 'Avis de clarté · risque relationnel',
      'report.statFlags': 'Alertes de risque',
      'report.statLayers': 'Couches balayées',
      'report.statClearance': 'Clarté',
      'report.statusH2': 'Statut',
      'report.howtoH2': 'Comment lire ce rapport de clarté',
      'report.howtoP1':
        'Ce dossier est le résultat d’une <strong>analyse approfondie complète</strong> du numéro soumis. Le système cherche les schémas qui inquiètent le plus : activité sur les applis de rencontre, contenu romantique de tiers, profils secondaires secrets, et tentatives de cacher des conversations sur la messagerie et les réseaux.',
      'report.howtoP2':
        '<strong>Votre résultat est un avis de clarté :</strong> après le passage complet, <strong>aucun signal d’infidélité n’a été trouvé pour ce sujet</strong>. C’est un vrai constat — une analyse propre est exactement ce que la plupart des membres espèrent recevoir.',
      'report.howtoP3':
        'Lorsque vous voyez <em>Enregistré</em>, le numéro est actif sur cette plateforme (courant, et ce n’est pas une alerte en soi). Lorsque vous voyez <em>fragments scellés / verrouillés</em>, du matériel privé a été localisé sous forme protégée pour votre dossier.',
      'report.howtoP4':
        'Le journal horodaté ci-dessous montre chaque étape exécutée avant que ce fichier soit scellé et livré.',
      'report.logH2': 'Journal d’exécution de l’analyse (preuve de travail)',
      'report.logLead':
        'Démarré <strong id="scanStart">—</strong> · Scellé <strong id="scanEnd">—</strong> · <strong id="recordsN">0</strong> sondages · <strong id="sourcesN">0</strong> familles de sources',
      'report.identityH2': 'Vérification d’identité',
      'report.deepH2': 'Analyse profonde · moteurs de risque',
      'report.deepLead':
        'Le téléphone et les ancres d’identité ont été traités par les moteurs de risque relationnel, de dissimulation et d’exposition. Les résultats sont rédigés pour un lecteur non technique.',
      'report.overlapH2': 'Identification des chevauchements de données',
      'report.overlapLead':
        'Les numéros recyclés peuvent porter des données d’inconnus. Nous vérifions que ce que nous avons trouvé appartient à <em>ce</em> titulaire — pour qu’un résultat propre ne soit pas pollué par un ancien propriétaire.',
      'report.histH2': 'Revue du cache supprimé / historique',
      'report.platformsH2': 'Carte de présence sur les plateformes (globale)',
      'report.platformsLead':
        'Ces lignes montrent chaque appli et couche réseau vérifiée pour ce numéro (messagerie, social, identité, opérateur). <strong>Enregistré ne signifie pas infidélité</strong> — cela indique seulement qu’un compte est lié au numéro. Le criblage de risque romantique / de tiers sur ces couches est revenu clair.',
      'report.coverageH2': 'Synthèse de couverture · tableau de risque',
      'report.coverageLead': 'Chaque bloc de risque que nous avons promis de balayer, avec un résultat en langage clair.',
      'report.certH3': 'Certificat de balayage achevé',
      'report.certP':
        'Ce dossier certifie que le balayage multicouche de <strong id="certPhone">—</strong> s’est terminé sans indicateurs ouverts d’infidélité et a été livré à l’acheteur dans le Centre de rapports sécurisés.',
      'report.conclusionH2': 'Conclusion finale',
      'report.analyticalLabel': 'Résultat analytique · langage clair',
      'report.pdfH3': 'Conservez une copie permanente',
      'report.pdfP':
        'Imprimez ou « Enregistrer au format PDF » pour toujours avoir la preuve que cette analyse a été livrée pour le dossier <span id="pdfCase">—</span>.',
      'report.pdfBtn': 'Enregistrer PDF / Imprimer le dossier',
      'report.confH3': 'Livraison confidentielle',
      'report.confP':
        'Ce dossier est privé pour l’acheteur. Le sujet n’est pas notifié. Partagez-le seulement si vous le choisissez. Conservez l’ID du dossier.',
      'report.rateH3': 'Ce rapport a-t-il livré ce que vous attendiez ?',
      'report.privacyH3': 'Données et confidentialité',
      'report.privacyP': 'Citez l’ID de votre dossier si vous demandez une suppression.',
      'report.privacyLink': 'Demander la suppression des données',
      'report.kpiRecords': 'Enregistrements sondés',
      'report.kpiSources': 'Sources',
      'report.kpiPlatforms': 'Plateformes trouvées',
      'report.kpiFlags': 'Alertes de risque',
      'report.promise.scan.t': 'Analyser le numéro de bout en bout',
      'report.promise.scan.d': 'Terminé — voir le journal horodaté',
      'report.promise.risk.t': 'Vérifier le risque messagerie / social',
      'report.promise.risk.d': 'Terminé — aucune charge d’infidélité',
      'report.promise.file.t': 'Livrer un dossier écrit',
      'report.promise.file.d': 'Terminé — cette page est la livraison',
      'report.promise.private.t': 'Le garder privé vis-à-vis du sujet',
      'report.promise.private.d': 'Terminé — aucun chemin de notification du sujet',
      'report.id.thField': 'Champ',
      'report.id.thValue': 'Valeur',
      'report.id.thStatus': 'Statut',
      'report.id.subject': 'Libellé du sujet',
      'report.id.country': 'Pays',
      'report.id.carrier': 'Opérateur',
      'report.id.lineType': 'Type de ligne',
      'report.id.lineStatus': 'Statut de la ligne',
      'report.id.risk': 'Tag de risque relationnel',
      'report.id.email': 'E-mail / adresse sélectionnés',
      'report.id.emailVal': 'Non requis pour ce balayage',
      'report.id.riskVal': 'CLAIR',
      'report.badge.provided': 'Fourni + lié',
      'report.badge.numberLinked': 'Lié au numéro',
      'report.badge.matched': 'Correspondant',
      'report.badge.classified': 'Classé',
      'report.badge.active': 'Actif',
      'report.badge.noFlags': 'Aucune alerte',
      'report.badge.optional': 'Optionnel',
      'report.badge.clear': 'Clair',
      'report.deepAlert':
        '<strong>Les moteurs de risque se sont terminés au clair.</strong> {groups} groupes d’enregistrements et {signals} signaux de compte ont été évalués. Couches de risque rencontre / infidélité : <strong>0 hit</strong>.',
      'report.clear.romantic.t': 'Conversations romantiques de tiers',
      'report.clear.romantic.d': 'Aucune activité de chat affectueux avec un tiers n’a été trouvée pour ce sujet.',
      'report.clear.dating.t': 'Plateformes de rencontre et d’infidélité',
      'report.clear.dating.d': 'Aucune correspondance de ce numéro / identité sur ces plateformes.',
      'report.clear.hidden.t': 'Activité cachée ou supprimée de dissimulation',
      'report.clear.hidden.d': 'Aucun schéma de dissimulation massive ou de double identité n’a été lié au sujet.',
      'report.clear.secret.t': 'Profils secondaires secrets',
      'report.clear.secret.d': 'Aucun cluster de comptes secrets suggérant une double vie n’a été trouvé.',
      'report.deepClose':
        '<strong>En résumé :</strong> les contrôles profonds n’ont trouvé aucun indicateur d’infidélité. Des enregistrements d’applis peuvent encore apparaître (normal). Le contenu privé de cette livraison est scellé dans des blocs protégés et a été criblé comme clair.',
      'report.overlap.submit.l': 'Données soumises',
      'report.overlap.submit.t': 'Acceptées et normalisées',
      'report.overlap.submit.d': 'Numéro routé vers la pile pays correcte pour un passage complet.',
      'report.overlap.prior.l': 'Chevauchement avec un titulaire précédent',
      'report.overlap.prior.t': 'Aucun chevauchement détecté',
      'report.overlap.prior.d': 'Les résultats ne sont pas pollués par un ancien propriétaire de cette ligne.',
      'report.overlap.attr.l': 'Attribution',
      'report.overlap.attr.t': 'Sujet actuel uniquement',
      'report.overlap.attr.d': 'La clarté s’applique au titulaire du numéro soumis.',
      'report.overlapClose':
        'Attribution propre. Votre résultat « aucun signal d’infidélité » est lié au titulaire actuel de ce numéro.',
      'report.hist.cache.l': 'Cache historique',
      'report.hist.cache.t': 'Revue effectuée',
      'report.hist.cache.d': 'Couches historiques / en cache vérifiées avant de sceller la clarté.',
      'report.hist.social.l': 'Cache social supprimé',
      'report.hist.social.t': 'Aucun élément de risque',
      'report.hist.social.d': 'Aucun paquet social romantique supprimé attribué au sujet.',
      'report.hist.conv.l': 'Cache de conversations',
      'report.hist.conv.t': 'Aucun fil d’infidélité caché',
      'report.hist.conv.d': 'Aucun paquet de fil romantique caché de tiers n’a été renvoyé.',
      'report.hist.prev.l': 'Titulaire précédent',
      'report.hist.prev.t': 'Aucune correspondance',
      'report.hist.prev.d': 'Aucun paquet de titulaire alternatif n’a été joint à l’avis final.',
      'report.histClose':
        'Les couches historiques confirment la même clarté — rien n’a été rouvert comme signal d’infidélité.',
      'report.fragTitle': 'Surface privée détectée · contenu scellé (pas une alerte de risque)',
      'report.fragMedia': 'Média scellé',
      'report.fragBody': 'Corps scellé',
      'report.cov.thArea': 'Zone de balayage',
      'report.cov.thResult': 'Résultat',
      'report.cov.wa': 'Écran de risque WhatsApp',
      'report.cov.ig': 'Écran de risque Instagram / Facebook',
      'report.cov.dating': 'Plateformes de rencontre et d’infidélité',
      'report.cov.romantic': 'Paquet de contenu romantique de tiers',
      'report.cov.deleted': 'Paquet de dissimulation supprimée',
      'report.cov.cred': 'Cluster d’exposition d’identifiants',
      'report.cov.prior': 'Pollution d’un titulaire précédent',
      'report.cov.msg': 'Présence sur les plateformes de messagerie',
      'report.cov.social': 'Présence d’enregistrement social',
      'report.cov.carrier': 'Couche opérateur / identité',
      'report.cov.cross': 'Corrélation inter-plateformes',
      'report.cov.seal': 'Sceau final de clarté',
      'report.cov.rClear': 'Clair',
      'report.cov.rNoMatch': 'Aucune correspondance',
      'report.cov.rPresent': 'Présent · criblé',
      'report.cov.rMatched': 'Correspondant',
      'report.cov.rDone': 'Terminé',
      'report.cov.rIssued': 'Émis',
      'report.covCount':
        '<strong>Tous les blocs de risque relationnel sont clairs.</strong> {n} couches d’exécution ont tourné avant que ce fichier vous soit livré.',
      'report.concl.1': 'Livraison confirmée : le dossier scellé de {phone} est sur cette page ({id}).',
      'report.concl.2':
        'Les contrôles d’infidélité ont renvoyé zéro alerte (applis de rencontre, activité romantique de tiers, schémas de dissimulation).',
      'report.concl.3':
        '{n} couches d’applis et de réseau ont été vérifiées — enregistrements ordinaires uniquement, tous criblés comme clairs.',
      'report.concl.4':
        'Les fragments privés protégés restent scellés dans cette livraison et ne changent pas le résultat propre.',
      'report.analytical':
        'En clair : nous avons exécuté l’analyse approfondie que vous avez payée et livré ce dossier écrit. Nous n’avons pas trouvé de signes d’une aventure ou d’une double vie romantique liés à ce numéro. Nous avons trouvé une présence d’applis ordinaire (WhatsApp et similaires), ce qui est attendu, criblée sans risque relationnel. Confiance de clarté : {score} %.',
      'report.rateThanks': 'Merci — enregistrez le PDF pour toujours avoir une preuve de livraison.',
      'report.rateSave': 'Enregistrez le PDF si vous voulez une copie permanente de cette livraison.',

      'engine.holder': 'Titulaire lié au numéro soumis',
      'engine.verdict': 'AUCUN SIGNAL D’INFIDÉLITÉ TROUVÉ',
      'engine.verdictSub':
        'Balayage multicouche terminé. Aucune correspondance d’appli de rencontre, aucun contenu romantique de tiers, aucun paquet de dissimulation attribué à ce sujet.',
      'engine.status.delivered': 'Livré',
      'engine.channel': 'Centre de rapports sécurisés',
      'engine.line.mobile': 'Mobile',
      'engine.line.mvno': 'Mobile (MVNO)',
      'engine.line.active': 'Actif',
      'engine.status.registered': 'Enregistré',
      'engine.note.network': 'Correspondance réseau pour ce pays',
      'engine.note.sealed': 'Actif · contenu privé scellé dans cette livraison',
      'engine.note.linked': 'Lié · aucun risque relationnel trouvé',
      'engine.cat.messaging': 'Messagerie',
      'engine.cat.social_messages': 'Social et messages',
      'engine.cat.social_dm': 'Social et messages directs',
      'engine.cat.accounts': 'Comptes',
      'engine.cat.device': 'Appareil et comptes',
      'engine.cat.caller_id': 'Identification de l’appelant',
      'engine.cat.social': 'Réseaux sociaux',
      'engine.cat.professional': 'Réseau professionnel',
      'engine.cat.tel': 'Télécommunications · {country}',
      'engine.layer.phone': 'Format du téléphone et routage pays',
      'engine.layer.carrier': 'Réseau mobile / correspondance opérateur',
      'engine.layer.whatsapp': 'Contrôle approfondi WhatsApp',
      'engine.layer.fbig': 'Contrôle des liens Facebook et Instagram',
      'engine.layer.messengers': 'Messagers secondaires (Telegram / Snap)',
      'engine.layer.callerid': 'Identification de l’appelant et graphe de noms',
      'engine.layer.accounts': 'Couche de comptes Google et Apple',
      'engine.layer.social': 'Index d’activité sociale',
      'engine.layer.dating': 'Scan des plateformes de rencontre et d’infidélité',
      'engine.layer.hidden': 'Profil caché / double identité',
      'engine.layer.overlap': 'Chevauchement avec un titulaire précédent du numéro',
      'engine.layer.deleted': 'Couches de contenu supprimé et archivé',
      'engine.layer.cross': 'Corrélation inter-applis',
      'engine.layer.seal': 'Sceau final de clarté',
      'engine.country.US': 'États-Unis',
      'engine.country.BR': 'Brésil',
      'engine.country.PT': 'Portugal',
      'engine.country.ES': 'Espagne',
      'engine.country.FR': 'France',
      'engine.country.DE': 'Allemagne',
      'engine.country.GB': 'Royaume-Uni',
      'engine.country.IT': 'Italie',
      'engine.country.MX': 'Mexique',
      'engine.country.AR': 'Argentine',
      'engine.country.AU': 'Australie',
      'engine.country.INTL': 'International'
    }
  };

  function normalize(lang) {
    lang = String(lang || '')
      .toLowerCase()
      .slice(0, 2);
    return LANGS.indexOf(lang) >= 0 ? lang : 'en';
  }

  function readStore(key) {
    try {
      return localStorage.getItem(key) || '';
    } catch (e) {
      return '';
    }
  }

  function writeStore(key, value) {
    try {
      localStorage.setItem(key, value);
    } catch (e) {}
  }

  function getLang() {
    try {
      var q = new URLSearchParams(w.location.search).get('lang');
      if (q && LANGS.indexOf(normalize(q)) >= 0) {
        writeStore(UI_KEY, normalize(q));
        return normalize(q);
      }
    } catch (e) {}
    var s = normalize(readStore(UI_KEY));
    return s || 'en';
  }

  function setLang(lang) {
    lang = normalize(lang);
    writeStore(UI_KEY, lang);
    return lang;
  }

  function getReportLang() {
    var s = normalize(readStore(REPORT_KEY));
    if (readStore(REPORT_KEY) && LANGS.indexOf(s) >= 0) return s;
    return getLang();
  }

  function setReportLang(lang) {
    lang = normalize(lang);
    writeStore(REPORT_KEY, lang);
    return lang;
  }

  function activeLang() {
    return mode === 'report' ? getReportLang() : getLang();
  }

  function locale(lang) {
    lang = normalize(lang || activeLang());
    return LOCALES[lang] || 'en-US';
  }

  function lookup(key, lang) {
    lang = normalize(lang || activeLang());
    var pack = D[lang] || D.en;
    if (pack[key]) return pack[key];
    if (D.en[key]) return D.en[key];
    return key;
  }

  function t(key, vars) {
    var s = lookup(key);
    if (vars) {
      Object.keys(vars).forEach(function (k) {
        s = s.replace(new RegExp('\\{' + k + '\\}', 'g'), String(vars[k]));
      });
    }
    return s;
  }

  function apply(root) {
    var el = root || document;
    var lang = activeLang();
    try {
      document.documentElement.lang = lang;
    } catch (e) {}
    var nodes = el.querySelectorAll('[data-i18n]');
    for (var i = 0; i < nodes.length; i++) {
      nodes[i].textContent = t(nodes[i].getAttribute('data-i18n'));
    }
    nodes = el.querySelectorAll('[data-i18n-html]');
    for (i = 0; i < nodes.length; i++) {
      nodes[i].innerHTML = t(nodes[i].getAttribute('data-i18n-html'));
    }
    nodes = el.querySelectorAll('[data-i18n-placeholder]');
    for (i = 0; i < nodes.length; i++) {
      nodes[i].placeholder = t(nodes[i].getAttribute('data-i18n-placeholder'));
    }
    var titled = el.querySelectorAll('[data-i18n-title]');
    for (i = 0; i < titled.length; i++) {
      document.title = t(titled[i].getAttribute('data-i18n-title'));
    }
  }

  w.I18n = {
    LANGS: LANGS,
    t: t,
    apply: apply,
    getLang: getLang,
    setLang: setLang,
    getReportLang: getReportLang,
    setReportLang: setReportLang,
    locale: locale,
    normalize: normalize,
    useReportLang: function () {
      mode = 'report';
      return getReportLang();
    },
    useUiLang: function () {
      mode = 'ui';
      return getLang();
    }
  };
})(window);
