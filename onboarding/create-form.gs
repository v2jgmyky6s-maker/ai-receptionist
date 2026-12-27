/**
 * Creates the AI Receptionist client onboarding Google Form + a response spreadsheet.
 *
 * How to use (one time, ~3 minutes):
 * 1. Go to https://script.google.com and click "New project".
 * 2. Delete everything in the editor, paste this whole file, and click Save.
 * 3. Click Run (with "createOnboardingForm" selected) and allow the permissions it asks for.
 * 4. Open View > Logs (or "Execution log"): copy the two links it prints.
 *    - "Share this link" = what clients fill in (use it as the Stripe redirect).
 *    - "Edit link" = for you, to tweak questions later.
 *
 * Each answer maps to a field in clients/<name>.json (shown in [brackets] in the
 * descriptions below), so a response can be turned straight into a client file.
 */
function createOnboardingForm() {
  var form = FormApp.create('AI Receptionist: Set Up Your Business');
  form.setDescription(
    'Thanks for signing up! These answers teach your AI receptionist about your business. ' +
    'It takes about 10 minutes. Only share prices and details you are happy for callers to hear. ' +
    'We will set everything up and text you when it is live (usually within 1 business day).'
  );
  form.setCollectEmail(true);
  form.setProgressBar(true);
  form.setConfirmationMessage(
    "Got it, thank you! We'll set up your receptionist and text you a test number within 1 business day."
  );

  // ---- Section 1: Business basics ----
  form.addSectionHeaderItem().setTitle('1. Your business');
  form.addTextItem().setTitle('Business name (as callers should hear it)')
    .setHelpText('Example: "Chosen Plumbing and Heating"  [name]').setRequired(true);
  form.addTextItem().setTitle('Your name and role').setRequired(true);
  form.addMultipleChoiceItem().setTitle('What type of business are you?')
    .setChoiceValues(['Plumbing / heating / boilers', 'HVAC', 'Electrician', 'Locksmith',
      'Auto repair / towing', 'Dental office', 'Chiropractor / medical', 'Law firm'])
    .showOtherOption(true).setRequired(true);
  form.addTextItem().setTitle('Business address (or neighborhood, if you work from home)')
    .setHelpText('[city]').setRequired(true);
  form.addParagraphTextItem().setTitle('Areas you serve')
    .setHelpText('Example: "Queens, Brooklyn and Nassau County"  [serviceArea]').setRequired(true);

  // ---- Section 2: Hours ----
  form.addSectionHeaderItem().setTitle('2. Hours');
  form.addParagraphTextItem().setTitle('Your business hours')
    .setHelpText('Example: "Mon-Fri 8am-5pm, Sat 9am-1pm, closed Sunday"  [hours]').setRequired(true);
  form.addMultipleChoiceItem().setTitle('Do you offer emergency / after-hours service?')
    .setChoiceValues(['Yes, 24/7', 'Yes, but only some hours (explain below)', 'No'])
    .setRequired(true);

  // ---- Section 3: Services & prices ----
  form.addSectionHeaderItem().setTitle('3. Services and pricing');
  form.addParagraphTextItem().setTitle('What services do you offer?')
    .setHelpText('List your main services. Example: "Drain cleaning, water heaters, boiler repair, leak detection"  [services]')
    .setRequired(true);
  form.addParagraphTextItem().setTitle('Prices the receptionist may tell callers (optional)')
    .setHelpText('Only what you are happy to quote, like "Service call $89" or "Drain cleaning from $149". ' +
      'Leave blank and it will say someone will call back with a quote.  [services]');
  form.addTextItem().setTitle('Online booking link (optional)')
    .setHelpText('If customers can book online, paste the link.  [bookingLink]');

  // ---- Section 4: Questions customers ask ----
  form.addSectionHeaderItem().setTitle('4. Common questions');
  form.addParagraphTextItem().setTitle('What do customers ask most, and how do you answer?')
    .setHelpText('Up to 5. Example: "Are you licensed? Yes, licensed and insured in NY."  ' +
      '"Do you offer financing? Yes, on jobs over $1,000."  [faq]').setRequired(true);
  form.addParagraphTextItem().setTitle('Anything the receptionist should NEVER say or promise?')
    .setHelpText('Example: "Never give a price for boiler replacement" or "Never promise same-day service".');

  // ---- Section 5: Emergencies ----
  form.addSectionHeaderItem().setTitle('5. Emergencies');
  form.addParagraphTextItem().setTitle('What counts as an emergency for you?')
    .setHelpText('Example: "No heat, burst pipe, flooding, gas smell, sewer backup"  [emergencyKeywords]')
    .setRequired(true);
  form.addParagraphTextItem().setTitle('What should the receptionist tell someone with an emergency?')
    .setHelpText('Example: "Shut off the main water valve. A plumber will call you back within 15 minutes." ' +
      'For gas smells we always tell callers to leave and call 911 first.  [emergencyInstructions]')
    .setRequired(true);

  // ---- Section 6: Getting your leads ----
  form.addSectionHeaderItem().setTitle('6. Where should we send your leads?');
  form.addTextItem().setTitle('Mobile number for instant lead texts')
    .setHelpText('Every caller\'s name, number and reason gets texted here.  [ownerSms]').setRequired(true);
  form.addTextItem().setTitle('Your business phone number (the one customers call now)').setRequired(true);
  form.addMultipleChoiceItem().setTitle('Which calls should the AI answer?')
    .setChoiceValues([
      'Only calls I miss or after hours (recommended)',
      'Every call',
      'Not sure, help me decide'])
    .setRequired(true);
  form.addTextItem().setTitle('Your website (optional)')
    .setHelpText('If you want the website chat bubble, we will send you one line of code to add.');

  // ---- Section 7: How it should sound ----
  form.addSectionHeaderItem().setTitle('7. How it sounds');
  form.addParagraphTextItem().setTitle('How should it greet callers? (optional)')
    .setHelpText('Example: "Thanks for calling Chosen Plumbing, how can I help?" ' +
      'It will always say it is your virtual assistant.  [greeting]');
  form.addMultipleChoiceItem().setTitle('Voice')
    .setChoiceValues(['Female', 'Male', 'No preference']).setRequired(true);
  form.addCheckboxItem().setTitle('Languages it should speak')
    .setChoiceValues(['English', 'Spanish (Premium plan)']).setRequired(true);

  // Responses go to a new spreadsheet in your Google Drive.
  var sheet = SpreadsheetApp.create('AI Receptionist - Onboarding Responses');
  form.setDestination(FormApp.DestinationType.SPREADSHEET, sheet.getId());

  Logger.log('Share this link with clients (and use it as the Stripe redirect): ' + form.getPublishedUrl());
  Logger.log('Edit link (for you): ' + form.getEditUrl());
  Logger.log('Responses spreadsheet: ' + sheet.getUrl());
}
