import type { Language } from '../types/feedback';

export interface RatingOptionCopy {
  value: number;
  emoji: string;
  label: string;
  shortDesc: string;
}

export interface CopyDictionary {
  brand: string;
  avatarUrl: string;
  languageLabel: string;
  languageNames: Record<Language, string>;
  common: {
    continue: string;
    skip: string;
    back: string;
    submit: string;
    submitting: string;
    optional: string;
    pressKeyPrefix: string;
    enterKey: string;
    cmdEnterKey: string;
    stepLabel: (current: number, total: number) => string;
    progressAriaLabel: (current: number, total: number) => string;
  };
  welcome: {
    headline: string;
    body: string;
    meta: string;
    startButton: string;
  };
  name: {
    question: string;
    hint: string;
    placeholder: string;
    errorRequired: string;
    errorTooLong: string;
  };
  organization: {
    question: string;
    hint: string;
    placeholder: string;
    errorTooLong: string;
  };
  rating: {
    question: string;
    hint: string;
    options: RatingOptionCopy[];
    clearSelection: string;
  };
  message: {
    question: string;
    hint: string;
    placeholder: string;
    errorRequired: string;
    errorTooLong: string;
    counterSuffix: string;
    subHint: string;
  };
  photo: {
    question: string;
    hint: string;
    dropzoneTitle: string;
    dropzoneSub: string;
    formatLine: string;
    replaceButton: string;
    removeButton: string;
    errorGif: string;
    errorFormat: string;
    errorSize: string;
  };
  consent: {
    question: string;
    hint: string;
    nameTitle: string;
    nameDesc: string;
    photoTitle: string;
    photoDesc: string;
    photoDisabledDesc: string;
    previewLabel: string;
    previewAnonymous: string;
    previewHiddenOrg: string;
    previewPrivateNotice: string;
    previewPartialNameNotice: string;
    previewPartialPhotoNotice: string;
    previewPublicNotice: string;
    previewFallbackQuote: string;
    submitErrorGeneric: string;
    retryButton: string;
  };
  success: {
    headline: (name: string) => string;
    body: string;
    signoff: string;
    summaryHeading: string;
    summaryNameLabel: string;
    summaryOrgLabel: string;
    summaryRatingLabel: string;
    summaryPhotoLabel: string;
    summaryConsentLabel: string;
    summaryNotProvided: string;
    summarySkipped: string;
    summaryPhotoAttached: string;
    consentBoth: string;
    consentNameOnly: string;
    consentPhotoOnly: string;
    consentPrivate: string;
    referenceLabel: string;
    sendAnother: string;
    backToWelcome: string;
  };
}

const BN_DIGITS = ['০', '১', '২', '৩', '৪', '৫', '৬', '৭', '৮', '৯'];

export function toBanglaDigits(value: number | string): string {
  return String(value).replace(/\d/g, (digit) => BN_DIGITS[Number(digit)] ?? digit);
}

export const COPY: Record<Language, CopyDictionary> = {
  en: {
    brand: 'Rayhan Ahmed',
    avatarUrl: '/assets/aistudio/kit-profile-picture-512__Custom__7dd47436.png',
    languageLabel: 'Select language',
    languageNames: {
      en: 'English',
      bn: 'বাংলা',
    },
    common: {
      continue: 'Continue',
      skip: 'Skip',
      back: 'Back',
      submit: 'Submit',
      submitting: 'Sending...',
      optional: 'Optional',
      pressKeyPrefix: 'press',
      enterKey: 'Enter',
      cmdEnterKey: 'Ctrl / ⌘ + Enter',
      stepLabel: (current, total) => `Step ${current} of ${total}`,
      progressAriaLabel: (current, total) => `Step ${current} of ${total}`,
    },
    welcome: {
      headline: "Let's reflect on our work together",
      body: "Hi, I'm Rayhan. Thank you for taking a minute to share your experience. Your honest feedback helps me get better at what I do, and I'm glad to hear from you.",
      meta: 'Takes about 1 minute · No sign-in',
      startButton: "Let's begin",
    },
    name: {
      question: "First, what's your name?",
      hint: "I'd love to know who I'm hearing from.",
      placeholder: 'Type your answer here...',
      errorRequired: 'Please enter your name before moving on.',
      errorTooLong: 'Please keep your name under 120 characters.',
    },
    organization: {
      question: 'Who do you work with?',
      hint: 'Add your company or team name, or skip this if our work was personal.',
      placeholder: 'Company, studio, or team',
      errorTooLong: 'Please keep this under 120 characters.',
    },
    rating: {
      question: 'How likely are you to recommend me to someone else?',
      hint: 'Pick what feels honest, or skip if you prefer to just write.',
      options: [
        { value: 1, emoji: '😕', label: 'Unlikely', shortDesc: 'Lots to fix' },
        { value: 2, emoji: '🤔', label: 'Not sure', shortDesc: 'Could be better' },
        { value: 3, emoji: '🙂', label: 'Maybe', shortDesc: 'Went okay' },
        { value: 4, emoji: '😊', label: 'Likely', shortDesc: 'Glad to suggest' },
        { value: 5, emoji: '🤩', label: 'Definitely', shortDesc: 'Easy yes' },
      ],
      clearSelection: 'Clear choice',
    },
    message: {
      question: 'How was working with me?',
      hint: 'Short or detailed, whatever comes to mind. Tell me what went well and what I could improve.',
      placeholder: 'Write your thoughts here...',
      errorRequired: 'Please write a short note before continuing.',
      errorTooLong: 'Please keep your note under 5,000 characters.',
      counterSuffix: '/ 5,000',
      subHint: 'What stood out most?',
    },
    photo: {
      question: 'Would you like to share a photo of yourself?',
      hint: "Completely optional. It keeps its original quality, and I won't share it publicly without your okay.",
      dropzoneTitle: 'Choose file or drag here',
      dropzoneSub: 'JPG, JPEG, PNG, or WebP',
      formatLine: 'Max 10 MB · No GIFs',
      replaceButton: 'Change photo',
      removeButton: 'Remove',
      errorGif: "GIFs aren't supported. Please pick a JPG, JPEG, PNG, or WebP image.",
      errorFormat: 'Please upload a JPG, JPEG, PNG, or WebP image.',
      errorSize: 'That file is over 10 MB. Please choose a smaller image.',
    },
    consent: {
      question: 'What can I share publicly?',
      hint: "Choose one, both, or neither. Your feedback matters either way, and I'll follow whatever you pick.",
      nameTitle: 'My name',
      nameDesc: 'Show my name (and organization, if added) with my feedback on your portfolio or social profiles.',
      photoTitle: 'My photo',
      photoDesc: 'Show the photo I uploaded next to my feedback.',
      photoDisabledDesc: 'No photo uploaded. You can leave this off or go back to add one.',
      previewLabel: 'Public preview',
      previewAnonymous: 'Anonymous',
      previewHiddenOrg: 'Private collaborator',
      previewPrivateNotice: 'Private only. Just between us.',
      previewPartialNameNotice: 'Only your name will show. Your photo stays private.',
      previewPartialPhotoNotice: 'Only your photo will show. Your name stays hidden.',
      previewPublicNotice: 'Your name and photo will show together.',
      previewFallbackQuote: 'Your note will show up here.',
      submitErrorGeneric: "Couldn't send that just now. Your answers are still here, so please try again.",
      retryButton: 'Try again',
    },
    success: {
      headline: (name) => `Thank you, ${name}!`,
      body: 'Your honesty and time mean a lot to me. I received everything safely and will read it carefully as I keep improving.',
      signoff: 'Rayhan',
      summaryHeading: 'Your submission',
      summaryNameLabel: 'Name',
      summaryOrgLabel: 'Organization',
      summaryRatingLabel: 'Recommendation',
      summaryPhotoLabel: 'Photo',
      summaryConsentLabel: 'Public sharing',
      summaryNotProvided: 'Not added',
      summarySkipped: 'Skipped',
      summaryPhotoAttached: 'Attached (original quality)',
      consentBoth: 'Name and photo',
      consentNameOnly: 'Name only',
      consentPhotoOnly: 'Photo only',
      consentPrivate: 'Private only',
      referenceLabel: 'Ref',
      sendAnother: 'Send another',
      backToWelcome: 'Done',
    },
  },
  bn: {
    brand: 'Rayhan Ahmed',
    avatarUrl: '/assets/aistudio/kit-profile-picture-512__Custom__7dd47436.png',
    languageLabel: 'ভাষা নির্বাচন করুন',
    languageNames: {
      en: 'English',
      bn: 'বাংলা',
    },
    common: {
      continue: 'পরবর্তী',
      skip: 'এড়িয়ে যান',
      back: 'পেছনে',
      submit: 'পাঠান',
      submitting: 'পাঠানো হচ্ছে...',
      optional: 'ঐচ্ছিক',
      pressKeyPrefix: 'চাপুন',
      enterKey: 'Enter',
      cmdEnterKey: 'Ctrl / ⌘ + Enter',
      stepLabel: (current, total) => `ধাপ ${toBanglaDigits(current)} / ${toBanglaDigits(total)}`,
      progressAriaLabel: (current, total) => `ধাপ ${toBanglaDigits(current)} এর মধ্যে ${toBanglaDigits(total)}`,
    },
    welcome: {
      headline: 'একসাথে কাজের অভিজ্ঞতা নিয়ে একটু কথা বলি',
      body: 'হাই, আমি রায়হান। একটু সময় নিয়ে আপনার অভিজ্ঞতা শেয়ার করার জন্য ধন্যবাদ। আপনার সৎ মতামত আমাকে কাজ আরও ভালো করতে সাহায্য করে।',
      meta: 'প্রায় ১ মিনিট সময় লাগবে · কোনো সাইন-ইন নেই',
      startButton: 'শুরু করুন',
    },
    name: {
      question: 'প্রথমে, আপনার নামটা কী?',
      hint: 'জানতে চাই কার কাছ থেকে এই কথাগুলো পাচ্ছি।',
      placeholder: 'এখানে আপনার নাম লিখুন...',
      errorRequired: 'এগিয়ে যাওয়ার আগে অনুগ্রহ করে আপনার নাম লিখুন।',
      errorTooLong: 'নামটি ১২০ অক্ষরের মধ্যে রাখুন।',
    },
    organization: {
      question: 'আপনি কোন প্রতিষ্ঠান বা দলের সাথে আছেন?',
      hint: 'চাইলে আপনার কোম্পানি বা টিমের নাম দিন। ব্যক্তিগত কাজ হলে এড়িয়ে যান।',
      placeholder: 'কোম্পানি, স্টুডিও বা টিম',
      errorTooLong: 'এটি ১২০ অক্ষরের মধ্যে রাখুন।',
    },
    rating: {
      question: 'অন্য কাউকে আমার সাথে কাজের পরামর্শ দেওয়ার সম্ভাবনা কতটুকু?',
      hint: 'যেটি ঠিক মনে হয় সেটি বেছে নিন। চাইলে এড়িয়েও যেতে পারেন।',
      options: [
        { value: 1, emoji: '😕', label: 'খুব কম', shortDesc: 'অনেক কিছু ঠিক করা দরকার' },
        { value: 2, emoji: '🤔', label: 'নিশ্চিত নই', shortDesc: 'আরও ভালো হতে পারত' },
        { value: 3, emoji: '🙂', label: 'মোটামুটি', shortDesc: 'ঠিকঠাক ছিল' },
        { value: 4, emoji: '😊', label: 'বেশ সম্ভাবনা', shortDesc: 'আনন্দে জানাব' },
        { value: 5, emoji: '🤩', label: 'অবশ্যই', shortDesc: 'নিঃসন্দেহে সুপারিশ করব' },
      ],
      clearSelection: 'বাছাই মুছুন',
    },
    message: {
      question: 'আমার সাথে কাজ করার অভিজ্ঞতা কেমন ছিল?',
      hint: 'সংক্ষিপ্ত হোক বা বড়, যা মনে এসেছে তাই লিখুন। কী ভালো লেগেছে আর কোথায় উন্নতি করা যায় জানান।',
      placeholder: 'আপনার কথাগুলো এখানে লিখুন...',
      errorRequired: 'এগিয়ে যাওয়ার আগে ছোট করে কিছু লিখুন।',
      errorTooLong: 'বার্তাটি ৫,০০০ অক্ষরের মধ্যে রাখুন।',
      counterSuffix: '/ ৫,০০০',
      subHint: 'কোন দিকটা সবচেয়ে মনে আছে?',
    },
    photo: {
      question: 'চাইলে আপনার একটি ছবি দিতে পারেন',
      hint: 'এটি সম্পূর্ণ ঐচ্ছিক। ছবির আসল কোয়ালিটি থাকবে এবং আপনার অনুমতি ছাড়া কোথাও প্রকাশ করব না।',
      dropzoneTitle: 'ফাইল বেছে নিন অথবা এখানে এনে ছাড়ুন',
      dropzoneSub: 'JPG, JPEG, PNG বা WebP',
      formatLine: 'সর্বোচ্চ ১০ MB · GIF চলবে না',
      replaceButton: 'ছবি বদলান',
      removeButton: 'মুছে ফেলুন',
      errorGif: 'GIF ফাইল চলবে না। অনুগ্রহ করে JPG, JPEG, PNG বা WebP ছবি দিন।',
      errorFormat: 'অনুগ্রহ করে JPG, JPEG, PNG বা WebP ছবি আপলোড করুন।',
      errorSize: 'ফাইলটি ১০ MB এর বেশি। একটু ছোট ছবি বেছে নিন।',
    },
    consent: {
      question: 'এর মধ্যে কোনটি প্রকাশ্যে ব্যবহার করতে পারি?',
      hint: 'একটি, দুটি, অথবা কোনোটিই না। যেটাই বাছেন, আমি ঠিক সেভাবেই রাখব।',
      nameTitle: 'আমার নাম',
      nameDesc: 'পোর্টফোলিও বা সোশ্যাল প্রোফাইলে মতামতের সাথে আপনার নাম (ও থাকলে প্রতিষ্ঠান) দেখানো যাবে।',
      photoTitle: 'আমার ছবি',
      photoDesc: 'মতামতের পাশে আপনার আপলোড করা ছবিটি দেখানো যাবে।',
      photoDisabledDesc: 'কোনো ছবি দেওয়া হয়নি। চাইলে এটি খালি রাখুন অথবা পেছনে গিয়ে ছবি যোগ করুন।',
      previewLabel: 'প্রকাশ্য প্রিভিউ',
      previewAnonymous: 'নাম প্রকাশে অনিচ্ছুক',
      previewHiddenOrg: 'ব্যক্তিগত সহযোগী',
      previewPrivateNotice: 'শুধু ব্যক্তিগত থাকবে, আমাদের মধ্যেই।',
      previewPartialNameNotice: 'শুধু আপনার নাম দেখাবে। ছবি ব্যক্তিগত থাকবে।',
      previewPartialPhotoNotice: 'শুধু আপনার ছবি দেখাবে। নাম গোপন থাকবে।',
      previewPublicNotice: 'আপনার নাম ও ছবি একসাথে দেখাবে।',
      previewFallbackQuote: 'আপনার লেখাটি ঠিক এখানে দেখা যাবে।',
      submitErrorGeneric: 'এই মুহূর্তে পাঠানো যায়নি। আপনার লেখাগুলো এখানেই আছে, আবার চেষ্টা করুন।',
      retryButton: 'আবার চেষ্টা করুন',
    },
    success: {
      headline: (name) => `ধন্যবাদ, ${name}!`,
      body: 'আপনার সময় আর সৎ মতামতের জন্য অনেক ধন্যবাদ। সবকিছু ঠিকমতো পৌঁছেছে। আমি মন দিয়ে পড়ব আর নিজেকে আরও ভালো করার চেষ্টা করব।',
      signoff: 'রায়হান',
      summaryHeading: 'আপনার পাঠানো তথ্য',
      summaryNameLabel: 'নাম',
      summaryOrgLabel: 'প্রতিষ্ঠান',
      summaryRatingLabel: 'সুপারিশ',
      summaryPhotoLabel: 'ছবি',
      summaryConsentLabel: 'প্রকাশের অনুমতি',
      summaryNotProvided: 'দেওয়া হয়নি',
      summarySkipped: 'এড়িয়ে গেছেন',
      summaryPhotoAttached: 'যুক্ত হয়েছে (মূল মান)',
      consentBoth: 'নাম ও ছবি',
      consentNameOnly: 'শুধু নাম',
      consentPhotoOnly: 'শুধু ছবি',
      consentPrivate: 'শুধু ব্যক্তিগত',
      referenceLabel: 'রেফ',
      sendAnother: 'আরেকটি পাঠান',
      backToWelcome: 'শেষ করুন',
    },
  },
};
