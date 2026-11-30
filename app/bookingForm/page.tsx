"use client";

import { useEffect, useRef, useState } from "react";
import HeaderNav from "@/components/header-nav";
import CaptchaGate, { CaptchaLocked } from "@/components/captcha-gate";
import { CAPTCHA_ENABLED } from "@/components/turnstile-widget";
import {
  ArrowRight,
  Info,
  Layers,
  Package as PackageIcon,
  Paperclip,
  Plus,
  X,
} from "lucide-react";
import {
  ChoiceCard,
  FormSection,
  JoinedSelect,
  OptionToggle,
  Required,
  SegmentedControl,
  SelectField,
  StepActions,
  StepTrail,
  addButtonClass,
  fieldClass,
  hintClass,
  joinedFieldClass,
  joinedInputClass,
  labelClass,
  questionClass,
  removeButtonClass,
  unitCardClass,
} from "@/components/form-fields";
import { useFormSteps } from "@/hooks/use-form-steps";

interface Item {
  id: string;
  description: string;
  commodityCode: string;
  sku: string;
  quantity: string;
  value: string;
  currency: string;
  weight: string;
  countryOfOrigin: string;
  manufacturerDetails: string;
}

interface Package {
  id: string;
  quantity: string;
  packageType: string;
  weight: string;
  length: string;
  width: string;
  height: string;
}

const COUNTRY_OPTIONS = [
  { code: "GB", name: "United Kingdom" },
  { code: "US", name: "United States" },
  { code: "CA", name: "Canada" },
  { code: "AU", name: "Australia" },
  { code: "DE", name: "Germany" },
  { code: "FR", name: "France" },
  { code: "IT", name: "Italy" },
  { code: "ES", name: "Spain" },
  { code: "NL", name: "Netherlands" },
  { code: "BE", name: "Belgium" },
  { code: "CH", name: "Switzerland" },
  { code: "AT", name: "Austria" },
  { code: "IE", name: "Ireland" },
  { code: "DK", name: "Denmark" },
  { code: "SE", name: "Sweden" },
  { code: "NO", name: "Norway" },
  { code: "FI", name: "Finland" },
  { code: "PL", name: "Poland" },
  { code: "CZ", name: "Czech Republic" },
  { code: "HU", name: "Hungary" },
];

// Country calling codes used for phone number country dropdowns
const COUNTRY_DIAL_CODES: Record<string, string> = {
  US: "+1",
  GB: "+44",
  CA: "+1",
  AU: "+61",
  DE: "+49",
  FR: "+33",
  IT: "+39",
  ES: "+34",
  NL: "+31",
  BE: "+32",
  CH: "+41",
  AT: "+43",
  IE: "+353",
  DK: "+45",
  SE: "+46",
  NO: "+47",
  FI: "+358",
  PL: "+48",
  CZ: "+420",
  HU: "+36",
};

const MEASUREMENT_OPTIONS = [
  { value: "metric", label: "Metric (kg/cm)" },
  { value: "imperial", label: "Imperial (lbs/in)" },
];

// The three address blocks share one set of fields, keyed by prefix
type AddressPrefix = "from" | "to" | "importer";
type AddressSuffix =
  | "Company"
  | "ContactName"
  | "Phone"
  | "PhoneCode"
  | "Email"
  | "Address1"
  | "Address2"
  | "City"
  | "State"
  | "Postcode"
  | "Country"
  | "Eori"
  | "VatEin";

const ADDRESS_PLACEHOLDERS: Record<
  AddressPrefix,
  {
    company: string;
    contactName: string;
    phone: string;
    email: string;
    address1: string;
    eori: string;
    vatEin: string;
  }
> = {
  from: {
    company: "Sender Company",
    contactName: "John Doe",
    phone: "555 123 4567",
    email: "sender@example.com",
    address1: "123 Main St",
    eori: "GB123456789000",
    vatEin: "VAT123456 / 12-3456789",
  },
  to: {
    company: "Recipient Company",
    contactName: "Jane Smith",
    phone: "1234 5678",
    email: "recipient@example.com",
    address1: "456 Market St",
    eori: "EU123456789000",
    vatEin: "VAT987654 / 98-7654321",
  },
  importer: {
    company: "Importer Company",
    contactName: "John Doe",
    phone: "1234 5678",
    email: "importer@example.com",
    address1: "789 Commerce Ave",
    eori: "EU123456789000",
    vatEin: "VAT987654 / 98-7654321",
  },
};

// Dial code plus number, or nothing when no number was typed, so a bare
// dial code is never sent as a phone number
const fullPhone = (dialCode: string, number: string) =>
  number.trim() ? `${dialCode || ""}${number.trim()}` : "";

const textareaClass =
  "w-full rounded-md border-2 border-[#1F447B] bg-white px-4 py-3 text-base text-[#324A6D] placeholder:text-[#324A6D]/40 transition-colors focus:border-[#EB993C] focus:outline-none";

const totalTileClass = "rounded-xl border-2 p-4 sm:p-5";

export default function BookingFormPage() {
  // The form stays locked until the visitor passes the captcha
  const [isHuman, setIsHuman] = useState(!CAPTCHA_ENABLED);
  const [isSubmitting, setIsSubmitting] = useState(false);

  const [formData, setFormData] = useState({
    // Booking contact details
    bookingName: "",
    bookingPhone: "",
    bookingEmail: "",
    bookingPhoneCode: COUNTRY_DIAL_CODES["US"],
    // From address details
    fromCountry: "US",
    fromPostcode: "",
    fromCompany: "",
    fromContactName: "",
    fromPhone: "",
    fromPhoneCode: COUNTRY_DIAL_CODES["US"],
    fromEmail: "",
    fromAddress1: "",
    fromAddress2: "",
    fromCity: "",
    fromState: "",
    fromEori: "",
    fromVatEin: "",
    // To address details
    toCountry: "US",
    toPostcode: "",
    toCompany: "",
    toContactName: "",
    toPhone: "",
    toPhoneCode: COUNTRY_DIAL_CODES["US"],
    toEmail: "",
    toAddress1: "",
    toAddress2: "",
    toCity: "",
    toState: "",
    toEori: "",
    toVatEin: "",
    // Importer address details
    importerIsDifferent: false,
    importerCountry: "US",
    importerPostcode: "",
    importerCompany: "",
    importerContactName: "",
    importerPhone: "",
    importerPhoneCode: COUNTRY_DIAL_CODES["US"],
    importerEmail: "",
    importerAddress1: "",
    importerAddress2: "",
    importerCity: "",
    importerState: "",
    importerEori: "",
    importerVatEin: "",
    // Options
    residentialAddress: false,
    requestPickup: false,
    dangerousGoods: false,
    dangerousGoodsCategory: "",
    requiresInsurance: false,
    uploadDocuments: false,
    emailNotifications: false,
    insuranceValue: "",
    insuranceCurrency: "USD",
    measurementUnit: "metric",
    // Pickup details
    pickupDate: "",
    pickupTimeStart: "",
    pickupTimeEnd: "",
    pickupInstructions: "",
    // References
    customerReference: "",
    customerReference2: "",
    orderNumber: "",
    invoiceNumber: "",
  });

  // Package shipment type: 'cartons' or 'pallets'
  const [packageShipmentType, setPackageShipmentType] = useState<string>("");

  const [packages, setPackages] = useState<Package[]>([
    {
      id: "1",
      quantity: "1",
      packageType: "parcel",
      weight: "",
      length: "",
      width: "",
      height: "",
    },
  ]);

  // Standalone items (not tied to packages)
  const [items, setItems] = useState<Item[]>([
    {
      id: "item-1",
      description: "",
      commodityCode: "",
      sku: "",
      quantity: "1",
      value: "",
      currency: "USD",
      weight: "",
      countryOfOrigin: "US",
      manufacturerDetails: "",
    },
  ]);

  // Uploaded documents
  const [documents, setDocuments] = useState<File[]>([]);

  const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const files = e.target.files ? Array.from(e.target.files) : [];
    setDocuments((prev) => [...prev, ...files]);
    // Clear the input so the same file can be added again if needed
    e.target.value = "";
  };

  const removeDocument = (index: number) => {
    setDocuments((prev) => prev.filter((_, i) => i !== index));
  };

  // Email notifications
  const [notifyEmails, setNotifyEmails] = useState<string[]>([""]);

  const handleNotifyEmailChange = (index: number, value: string) => {
    setNotifyEmails((prev) => prev.map((e, i) => (i === index ? value : e)));
  };

  const addNotifyEmail = () => {
    setNotifyEmails((prev) => (prev.length < 5 ? [...prev, ""] : prev));
  };

  const removeNotifyEmail = (index: number) => {
    setNotifyEmails((prev) => prev.filter((_, i) => i !== index));
  };

  const [isHeaderVisible, setIsHeaderVisible] = useState(false);
  const headerRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const el = headerRef.current;
    if (!el) return;

    // Reveal straight away when the header is already on screen at load, so
    // it never sits invisible waiting on the observer.
    const rect = el.getBoundingClientRect();
    if (rect.top < window.innerHeight && rect.bottom > 0) {
      setIsHeaderVisible(true);
    }

    const observer = new IntersectionObserver(
      (entries) => {
        if (entries.some((entry) => entry.isIntersecting)) {
          setIsHeaderVisible(true);
        }
      },
      { threshold: 0.05 },
    );
    observer.observe(el);

    return () => observer.disconnect();
  }, []);

  // Keep phone country codes in sync with selected countries
  useEffect(() => {
    setFormData((prev) => ({
      ...prev,
      fromPhoneCode: COUNTRY_DIAL_CODES[prev.fromCountry] || prev.fromPhoneCode,
    }));
  }, [formData.fromCountry]);

  useEffect(() => {
    setFormData((prev) => ({
      ...prev,
      toPhoneCode: COUNTRY_DIAL_CODES[prev.toCountry] || prev.toPhoneCode,
    }));
  }, [formData.toCountry]);

  useEffect(() => {
    setFormData((prev) => ({
      ...prev,
      importerPhoneCode:
        COUNTRY_DIAL_CODES[prev.importerCountry] || prev.importerPhoneCode,
    }));
  }, [formData.importerCountry]);

  // Default booking contact phone code to match "From" country
  useEffect(() => {
    setFormData((prev) => ({
      ...prev,
      bookingPhoneCode:
        COUNTRY_DIAL_CODES[prev.fromCountry] || prev.bookingPhoneCode,
    }));
  }, [formData.fromCountry]);

  const handleInputChange = (
    e: React.ChangeEvent<
      HTMLInputElement | HTMLSelectElement | HTMLTextAreaElement
    >,
  ) => {
    const { name, value, type, checked } = e.target as HTMLInputElement;
    setFormData((prev) => ({
      ...prev,
      [name]: type === "checkbox" ? checked : value,
    }));
  };

  const setMeasurementUnit = (value: string) => {
    setFormData((prev) => ({ ...prev, measurementUnit: value }));
  };

  const handlePackageChange = (
    packageId: string,
    field: keyof Package,
    value: string,
  ) => {
    setPackages((prev) =>
      prev.map((pkg) =>
        pkg.id === packageId ? { ...pkg, [field]: value } : pkg,
      ),
    );
  };

  // Item handlers (standalone)
  const handleItemChange = (
    itemId: string,
    field: keyof Item,
    value: string,
  ) => {
    setItems((prev) => {
      // If changing currency on the first item, update all items
      if (field === "currency") {
        const itemIndex = prev.findIndex((it) => it.id === itemId);
        if (itemIndex === 0) {
          return prev.map((it) => ({ ...it, currency: value }));
        }
      }
      // For other fields or non-first items, just update the specific item
      return prev.map((it) =>
        it.id === itemId ? { ...it, [field]: value } : it,
      );
    });
  };

  // Switching between cartons and pallets keeps each package's type in step
  const selectCartons = () => {
    setPackageShipmentType("cartons");
    setPackages((prev) =>
      prev.map((pkg) => ({
        ...pkg,
        packageType: pkg.packageType === "pallet" ? "parcel" : pkg.packageType,
      })),
    );
  };

  const selectPallets = () => {
    setPackageShipmentType("pallets");
    setPackages((prev) =>
      prev.map((pkg) => ({ ...pkg, packageType: "pallet" })),
    );
  };

  const addPackage = () => {
    const newPackage: Package = {
      id: Date.now().toString(),
      quantity: "1",
      packageType: packageShipmentType === "pallets" ? "pallet" : "parcel",
      weight: "",
      length: "",
      width: "",
      height: "",
    };
    setPackages((prev) => [...prev, newPackage]);
  };

  const removePackage = (packageId: string) => {
    if (packages.length > 1) {
      setPackages((prev) => prev.filter((pkg) => pkg.id !== packageId));
    }
  };

  const addItem = () => {
    // Use the first item's currency if items exist, otherwise default to USD
    const inheritedCurrency = items.length > 0 ? items[0].currency : "USD";

    const newItem: Item = {
      id: `item-${Date.now()}-${Math.floor(Math.random() * 1000)}`,
      description: "",
      commodityCode: "",
      sku: "",
      quantity: "1",
      value: "",
      currency: inheritedCurrency,
      weight: "",
      countryOfOrigin: "US",
      manufacturerDetails: "",
    };
    setItems((prev) => [...prev, newItem]);
  };

  const removeItem = (itemId: string) => {
    setItems((prev) =>
      prev.length > 1 ? prev.filter((i) => i.id !== itemId) : prev,
    );
  };

  const addressKey = (prefix: AddressPrefix, suffix: AddressSuffix) =>
    `${prefix}${suffix}` as const;

  // One side of the shipment as the billing system expects it
  const addressPayload = (prefix: AddressPrefix) => ({
    country: formData[addressKey(prefix, "Country")],
    postcode: formData[addressKey(prefix, "Postcode")],
    company: formData[addressKey(prefix, "Company")],
    contactName: formData[addressKey(prefix, "ContactName")],
    phone: fullPhone(
      formData[addressKey(prefix, "PhoneCode")],
      formData[addressKey(prefix, "Phone")],
    ),
    email: formData[addressKey(prefix, "Email")],
    address1: formData[addressKey(prefix, "Address1")],
    address2: formData[addressKey(prefix, "Address2")],
    city: formData[addressKey(prefix, "City")],
    state: formData[addressKey(prefix, "State")],
    eori: formData[addressKey(prefix, "Eori")],
    vatEin: formData[addressKey(prefix, "VatEin")],
    contactRef: "",
  });

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (isSubmitting) return;
    // Continue submits the form too; only the last step actually sends
    if (!steps.advance()) return;

    // Block submit if validation fails
    if (weightValidationError) {
      alert(
        `Cannot book shipment: total item weight (${totalItemWeight.toFixed(
          2,
        )} ${unitLabel}) exceeds total package weight (${totalPackageWeight.toFixed(
          2,
        )} ${unitLabel}). Adjust weights or add packages.`,
      );
      return;
    }
    // Basic validation for pickup range
    if (formData.requestPickup) {
      if (
        formData.pickupTimeStart &&
        formData.pickupTimeEnd &&
        formData.pickupTimeStart >= formData.pickupTimeEnd
      ) {
        alert("Pickup end time must be after start time");
        return;
      }
    }

    const payload = {
      bookingContact: {
        name: formData.bookingName,
        phone: fullPhone(formData.bookingPhoneCode, formData.bookingPhone),
        email: formData.bookingEmail,
      },
      from: addressPayload("from"),
      to: addressPayload("to"),
      importerIsDifferent: formData.importerIsDifferent,
      ...(formData.importerIsDifferent
        ? { importer: addressPayload("importer") }
        : {}),
      options: {
        residentialAddress: formData.residentialAddress,
        requestPickup: formData.requestPickup,
        pickupDate: formData.pickupDate,
        pickupTimeStart: formData.pickupTimeStart,
        pickupTimeEnd: formData.pickupTimeEnd,
        pickupInstructions: formData.pickupInstructions,
        dangerousGoods: formData.dangerousGoods,
        dangerousGoodsCategory: formData.dangerousGoodsCategory,
        requiresInsurance: formData.requiresInsurance,
        uploadDocuments: formData.uploadDocuments,
        emailNotifications: formData.emailNotifications,
        notifyEmails,
        insuranceValue: formData.insuranceValue,
        insuranceCurrency: formData.insuranceCurrency,
        measurementUnit: formData.measurementUnit,
      },
      packages,
      documents: documents.map((f) => ({
        name: f.name,
        size: f.size,
        type: f.type,
      })),
      items,
      references: {
        customerReference: formData.customerReference,
        customerReference2: formData.customerReference2,
        orderNumber: formData.orderNumber,
        invoiceNumber: formData.invoiceNumber,
      },
      metadata: {
        source: "Global American",
      },
    };

    setIsSubmitting(true);
    try {
      const response = await fetch("/api/booking-submit", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify({ payload }),
      });

      if (!response.ok) {
        const detail = await response
          .json()
          .then((data: { message?: string }) => data?.message)
          .catch(() => undefined);
        throw new Error(
          `Failed to submit booking: ${detail || response.statusText}`,
        );
      }

      const result = await response.json();
      const bookingData = (result?.data ?? {}) as {
        booking_reference?: string;
        upload_token?: string;
      };
      const bookingReference = bookingData.booking_reference;

      // The booking exists at this point, so a document upload failure must
      // not read as a failed booking — it gets its own note instead.
      let documentsNote = "";
      if (formData.uploadDocuments && documents.length > 0) {
        documentsNote =
          "\n\nYour documents could not be attached automatically. Please send them to us by email, quoting your booking reference.";
        if (bookingData.upload_token) {
          try {
            const documentsForm = new FormData();
            documentsForm.append("token", bookingData.upload_token);
            documents.forEach((file) =>
              documentsForm.append("documents", file, file.name),
            );
            const documentsResponse = await fetch("/api/booking-documents", {
              method: "POST",
              body: documentsForm,
            });
            if (documentsResponse.ok) {
              documentsNote = `\n\n${documents.length} document${
                documents.length !== 1 ? "s" : ""
              } attached to your booking.`;
            } else {
              const documentsError = (await documentsResponse
                .json()
                .catch(() => null)) as { message?: string } | null;
              if (documentsError?.message) {
                documentsNote = `\n\nYour documents could not be attached: ${documentsError.message} Please send them to us by email, quoting your booking reference.`;
              }
            }
          } catch (documentsError) {
            console.error("Error uploading booking documents:", documentsError);
          }
        }
      }

      alert(
        (bookingReference
          ? `Booking submitted successfully! Your reference is ${bookingReference}.`
          : "Booking submitted successfully!") + documentsNote,
      );
    } catch (error) {
      console.error("Error submitting booking:", error);
      const reason = error instanceof Error ? error.message : "";
      alert(
        reason
          ? `${reason}\n\nPlease try again.`
          : "Failed to submit booking. Please try again.",
      );
    } finally {
      setIsSubmitting(false);
    }
  };

  // Derived totals
  const isMetric = formData.measurementUnit === "metric";
  const unitLabel = isMetric ? "kg" : "lbs";
  const lengthUnit = isMetric ? "cm" : "in";
  const isPallets = packageShipmentType === "pallets";
  const packageNoun = isPallets ? "Pallet" : "Package";

  const totalPackageWeight = packages.reduce((sum, pkg) => {
    const qty = parseFloat(pkg.quantity || "0") || 0;
    const wt = parseFloat(pkg.weight || "0") || 0;
    return sum + qty * wt;
  }, 0);

  // Every item is priced in the first item's currency
  const baseCurrency = items.length > 0 ? items[0].currency || "USD" : "USD";

  const totalItemValue = items.reduce((sum, it) => {
    const qty = parseFloat(it.quantity || "0") || 0;
    const val = parseFloat(it.value || "0") || 0;
    return sum + qty * val;
  }, 0);

  // Stable server/client currency formatting to avoid hydration mismatches
  const formatCurrency = (code: string, amount: number) => {
    const map: Record<string, string> = {
      USD: "$",
      GBP: "£",
      EUR: "€",
      CAD: "CA$",
      AUD: "A$",
      JPY: "¥",
    };
    const symbol = map[code] ?? `${code} `;
    return `${symbol}${amount.toFixed(2)}`;
  };

  // Total weight based on items (quantity × weight)
  const totalItemWeight = items.reduce((sum, it) => {
    const qty = parseFloat(it.quantity || "0") || 0;
    const wt = parseFloat(it.weight || "0") || 0;
    return sum + qty * wt;
  }, 0);

  // Validation: total item weight must not exceed total package weight
  const weightValidationError = totalItemWeight > totalPackageWeight;
  const weightTileClass = `${totalTileClass} ${
    weightValidationError ? "border-[#E53935]" : "border-[#1F447B]/15"
  }`;

  // The weight rule is one the browser can't know, so it is set as a custom
  // error on the first item's weight field. That makes it part of the Items
  // step's own validation: the step can't be passed while it stands, and it
  // loses its tick if the package weights are lowered afterwards.
  // Declared before useFormSteps so it runs before the hook reads validity.
  const firstItemWeightRef = useRef<HTMLInputElement>(null);
  const weightErrorMessage = weightValidationError
    ? `Total item weight (${totalItemWeight.toFixed(2)} ${unitLabel}) exceeds total ${packageNoun.toLowerCase()} weight (${totalPackageWeight.toFixed(2)} ${unitLabel}).`
    : "";
  useEffect(() => {
    firstItemWeightRef.current?.setCustomValidity(weightErrorMessage);
  });

  // The form is a wizard: one step on screen at a time, with a breadcrumb
  // trail above it
  const steps = useFormSteps([
    "Contact",
    "From",
    "To",
    isPallets ? "Pallets" : "Packages",
    "Items",
    "References",
    "Options",
  ]);

  // Called as a function, not rendered as a component, so the inputs keep
  // their focus between keystrokes.
  const renderAddress = (prefix: AddressPrefix) => {
    const key = (suffix: AddressSuffix) => addressKey(prefix, suffix);
    const placeholders = ADDRESS_PLACEHOLDERS[prefix];

    return (
      <div className="grid grid-cols-1 gap-5 sm:grid-cols-2">
        <div>
          <label htmlFor={key("Company")} className={labelClass}>
            Company
          </label>
          <input
            id={key("Company")}
            type="text"
            name={key("Company")}
            value={formData[key("Company")]}
            onChange={handleInputChange}
            placeholder={placeholders.company}
            className={fieldClass}
          />
        </div>
        <div>
          <label htmlFor={key("ContactName")} className={labelClass}>
            Contact Name
          </label>
          <input
            id={key("ContactName")}
            type="text"
            name={key("ContactName")}
            value={formData[key("ContactName")]}
            onChange={handleInputChange}
            placeholder={placeholders.contactName}
            className={fieldClass}
          />
        </div>
        <div>
          <label htmlFor={key("Phone")} className={labelClass}>
            Phone
          </label>
          <div className={joinedFieldClass}>
            <JoinedSelect
              name={key("PhoneCode")}
              aria-label="Phone country code"
              value={formData[key("PhoneCode")]}
              onChange={handleInputChange}
            >
              {Object.entries(COUNTRY_DIAL_CODES).map(([iso, dial]) => (
                <option key={iso} value={dial}>{`${iso} ${dial}`}</option>
              ))}
            </JoinedSelect>
            <input
              id={key("Phone")}
              type="tel"
              name={key("Phone")}
              value={formData[key("Phone")]}
              onChange={handleInputChange}
              placeholder={placeholders.phone}
              className={joinedInputClass}
            />
          </div>
        </div>
        <div>
          <label htmlFor={key("Email")} className={labelClass}>
            Email
          </label>
          <input
            id={key("Email")}
            type="email"
            name={key("Email")}
            value={formData[key("Email")]}
            onChange={handleInputChange}
            placeholder={placeholders.email}
            className={fieldClass}
          />
        </div>
        <div>
          <label htmlFor={key("Address1")} className={labelClass}>
            Address Line 1
          </label>
          <input
            id={key("Address1")}
            type="text"
            name={key("Address1")}
            value={formData[key("Address1")]}
            onChange={handleInputChange}
            placeholder={placeholders.address1}
            className={fieldClass}
          />
        </div>
        <div>
          <label htmlFor={key("Address2")} className={labelClass}>
            Address Line 2
          </label>
          <input
            id={key("Address2")}
            type="text"
            name={key("Address2")}
            value={formData[key("Address2")]}
            onChange={handleInputChange}
            placeholder="Suite / Unit / Apt"
            className={fieldClass}
          />
        </div>
        <div>
          <label htmlFor={key("City")} className={labelClass}>
            City
          </label>
          <input
            id={key("City")}
            type="text"
            name={key("City")}
            value={formData[key("City")]}
            onChange={handleInputChange}
            className={fieldClass}
          />
        </div>
        <div>
          <label htmlFor={key("State")} className={labelClass}>
            State / Province
          </label>
          <input
            id={key("State")}
            type="text"
            name={key("State")}
            value={formData[key("State")]}
            onChange={handleInputChange}
            className={fieldClass}
          />
        </div>
        <div>
          <label htmlFor={key("Postcode")} className={labelClass}>
            Postcode / ZIP <Required />
          </label>
          <input
            id={key("Postcode")}
            type="text"
            name={key("Postcode")}
            value={formData[key("Postcode")]}
            onChange={handleInputChange}
            className={fieldClass}
            required
          />
        </div>
        <div>
          <label htmlFor={key("Country")} className={labelClass}>
            Country <Required />
          </label>
          <SelectField
            id={key("Country")}
            name={key("Country")}
            value={formData[key("Country")]}
            onChange={handleInputChange}
            required
          >
            {COUNTRY_OPTIONS.map((country) => (
              <option key={country.code} value={country.code}>
                {country.name}
              </option>
            ))}
          </SelectField>
        </div>
        <div>
          <label htmlFor={key("Eori")} className={labelClass}>
            EORI Number
          </label>
          <input
            id={key("Eori")}
            type="text"
            name={key("Eori")}
            value={formData[key("Eori")]}
            onChange={handleInputChange}
            placeholder={placeholders.eori}
            className={fieldClass}
          />
        </div>
        <div>
          <label htmlFor={key("VatEin")} className={labelClass}>
            VAT / EIN Number
          </label>
          <input
            id={key("VatEin")}
            type="text"
            name={key("VatEin")}
            value={formData[key("VatEin")]}
            onChange={handleInputChange}
            placeholder={placeholders.vatEin}
            className={fieldClass}
          />
        </div>
      </div>
    );
  };

  return (
    <div className="flex flex-col min-h-screen text-foreground">
      <HeaderNav />
      <main className="relative flex-1">
        <section className="pt-28 pb-16 md:pt-32 md:pb-20">
          <div className="container mx-auto max-w-6xl px-4 sm:px-6 lg:px-8">
            <div
              ref={headerRef}
              className={`mb-10 max-w-2xl transition-all duration-700 md:mb-14 ${
                isHeaderVisible
                  ? "opacity-100 translate-y-0"
                  : "opacity-0 translate-y-4"
              }`}
            >
              <h1 className="text-4xl md:text-5xl font-bold leading-tight">
                <span className="text-[#1F447B]">Book Your</span>{" "}
                <span className="text-[#EB993C]">Shipment</span>
              </h1>
              <p className="mt-4 text-lg leading-relaxed text-[#324A6D]/70">
                Tell us where it&apos;s collected from, where it&apos;s going
                and what&apos;s inside, and we&apos;ll get your shipment booked.
              </p>
            </div>

            {!isHuman && (
              <CaptchaGate
                description="Complete this quick check to unlock the booking form."
                onVerified={() => setIsHuman(true)}
                className="mb-10 md:mb-12"
              />
            )}

            {/* No panel behind the form: the step sits on the page
                background, between navy rules like the quote page. */}
            <CaptchaLocked unlocked={isHuman}>
              <form
                onSubmit={handleSubmit}
                noValidate
                className="space-y-10 md:space-y-12"
              >
                <StepTrail label="Booking progress" {...steps.trailProps} />

                <FormSection
                  {...steps.stepProps(0)}
                  title="Booking Contact"
                  description="Who should we contact about this booking?"
                >
                  <div className="grid grid-cols-1 gap-5 sm:grid-cols-2">
                    <div>
                      <label htmlFor="bookingName" className={labelClass}>
                        Name
                      </label>
                      <input
                        id="bookingName"
                        type="text"
                        name="bookingName"
                        value={formData.bookingName}
                        onChange={handleInputChange}
                        placeholder="Primary contact name"
                        className={fieldClass}
                      />
                    </div>
                    <div>
                      <label htmlFor="bookingPhone" className={labelClass}>
                        Phone
                      </label>
                      <div className={joinedFieldClass}>
                        <JoinedSelect
                          name="bookingPhoneCode"
                          aria-label="Phone country code"
                          value={formData.bookingPhoneCode}
                          onChange={handleInputChange}
                        >
                          {Object.entries(COUNTRY_DIAL_CODES).map(
                            ([iso, dial]) => (
                              <option
                                key={iso}
                                value={dial}
                              >{`${iso} ${dial}`}</option>
                            ),
                          )}
                        </JoinedSelect>
                        <input
                          id="bookingPhone"
                          type="tel"
                          name="bookingPhone"
                          value={formData.bookingPhone}
                          onChange={handleInputChange}
                          placeholder="555 123 4567"
                          className={joinedInputClass}
                        />
                      </div>
                    </div>
                    <div className="sm:col-span-2">
                      <label htmlFor="bookingEmail" className={labelClass}>
                        Email
                      </label>
                      <input
                        id="bookingEmail"
                        type="email"
                        name="bookingEmail"
                        value={formData.bookingEmail}
                        onChange={handleInputChange}
                        placeholder="contact@example.com"
                        className={`${fieldClass} sm:max-w-[calc(50%-0.625rem)]`}
                      />
                    </div>
                  </div>
                </FormSection>

                <FormSection
                  {...steps.stepProps(1)}
                  title="From Address"
                  description="Where the shipment is collected from."
                >
                  {renderAddress("from")}
                </FormSection>

                <FormSection
                  {...steps.stepProps(2)}
                  title="To Address"
                  description="Where the shipment is delivered to."
                >
                  {renderAddress("to")}

                  <OptionToggle
                    name="importerIsDifferent"
                    checked={formData.importerIsDifferent}
                    onChange={handleInputChange}
                    title={'Importer is different to the "To" address'}
                    description="Add separate details for the importer of record."
                  />

                  {formData.importerIsDifferent && (
                    <div>
                      <h3 className={questionClass}>Importer Address</h3>
                      {renderAddress("importer")}
                    </div>
                  )}
                </FormSection>

                <FormSection
                  {...steps.stepProps(3)}
                  title={isPallets ? "Pallet Details" : "Package Details"}
                  description="What you're shipping, with weights and dimensions."
                >
                  <div className="space-y-6">
                    <div>
                      <h3 className={questionClass}>What are you shipping?</h3>
                      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
                        <ChoiceCard
                          icon={PackageIcon}
                          title="Cartons / Packages"
                          description="Individual parcels, boxes, or envelopes"
                          selected={packageShipmentType === "cartons"}
                          onSelect={selectCartons}
                        />
                        <ChoiceCard
                          icon={Layers}
                          title="Pallets / Skids"
                          description="Palletized freight or skids"
                          selected={isPallets}
                          onSelect={selectPallets}
                        />
                      </div>
                    </div>
                    <SegmentedControl
                      label="Units"
                      name="measurementUnit"
                      value={formData.measurementUnit}
                      options={MEASUREMENT_OPTIONS}
                      onChange={setMeasurementUnit}
                    />
                  </div>

                  {/* Packages only show once a shipment type is picked */}
                  {packageShipmentType && (
                    <div className="space-y-4">
                      {packages.map((pkg, index) => (
                        <div key={pkg.id} className={unitCardClass}>
                          <div className="mb-4 flex items-center justify-between gap-4">
                            <h4 className="text-base font-semibold text-[#1F447B]">
                              {packageNoun} {index + 1}
                            </h4>
                            {packages.length > 1 && (
                              <button
                                type="button"
                                onClick={() => removePackage(pkg.id)}
                                className={removeButtonClass}
                              >
                                <X className="h-4 w-4" aria-hidden />
                                Remove
                              </button>
                            )}
                          </div>
                          <div
                            className={`grid grid-cols-2 items-end gap-4 md:grid-cols-3 ${
                              isPallets ? "xl:grid-cols-5" : "xl:grid-cols-6"
                            }`}
                          >
                            <div>
                              <label
                                htmlFor={`package-${pkg.id}-quantity`}
                                className={labelClass}
                              >
                                Quantity
                              </label>
                              <input
                                id={`package-${pkg.id}-quantity`}
                                type="number"
                                value={pkg.quantity}
                                onChange={(e) =>
                                  handlePackageChange(
                                    pkg.id,
                                    "quantity",
                                    e.target.value,
                                  )
                                }
                                className={fieldClass}
                                placeholder="1"
                                min="1"
                                required
                              />
                            </div>
                            {!isPallets && (
                              <div>
                                <label
                                  htmlFor={`package-${pkg.id}-type`}
                                  className={labelClass}
                                >
                                  Type
                                </label>
                                <SelectField
                                  id={`package-${pkg.id}-type`}
                                  value={pkg.packageType}
                                  onChange={(e) =>
                                    handlePackageChange(
                                      pkg.id,
                                      "packageType",
                                      e.target.value,
                                    )
                                  }
                                >
                                  <option value="envelope">Envelope</option>
                                  <option value="packet">Packet</option>
                                  <option value="parcel">Parcel</option>
                                </SelectField>
                              </div>
                            )}
                            <div>
                              <label
                                htmlFor={`package-${pkg.id}-weight`}
                                className={labelClass}
                              >
                                Weight ({unitLabel})
                              </label>
                              <input
                                id={`package-${pkg.id}-weight`}
                                type="number"
                                value={pkg.weight}
                                onChange={(e) =>
                                  handlePackageChange(
                                    pkg.id,
                                    "weight",
                                    e.target.value,
                                  )
                                }
                                className={fieldClass}
                                step="0.1"
                                required
                              />
                            </div>
                            {(["length", "width", "height"] as const).map(
                              (dimension) => (
                                <div key={dimension}>
                                  <label
                                    htmlFor={`package-${pkg.id}-${dimension}`}
                                    className={labelClass}
                                  >
                                    <span className="capitalize">
                                      {dimension}
                                    </span>{" "}
                                    ({lengthUnit})
                                  </label>
                                  <input
                                    id={`package-${pkg.id}-${dimension}`}
                                    type="number"
                                    value={pkg[dimension]}
                                    onChange={(e) =>
                                      handlePackageChange(
                                        pkg.id,
                                        dimension,
                                        e.target.value,
                                      )
                                    }
                                    className={fieldClass}
                                    required
                                  />
                                </div>
                              ),
                            )}
                          </div>
                        </div>
                      ))}

                      <button
                        type="button"
                        onClick={addPackage}
                        className={addButtonClass}
                      >
                        <Plus className="h-4 w-4" aria-hidden />
                        Add Another {packageNoun}
                      </button>
                    </div>
                  )}
                </FormSection>

                <FormSection
                  {...steps.stepProps(4)}
                  title="Item Details"
                  description="The goods inside the shipment, for customs."
                >
                  <div className="space-y-4">
                    {items.map((item, itemIndex) => (
                      <div key={item.id} className={unitCardClass}>
                        <div className="mb-4 flex items-center justify-between gap-4">
                          <h4 className="text-base font-semibold text-[#1F447B]">
                            Item {itemIndex + 1}
                          </h4>
                          {items.length > 1 && (
                            <button
                              type="button"
                              onClick={() => removeItem(item.id)}
                              className={removeButtonClass}
                            >
                              <X className="h-4 w-4" aria-hidden />
                              Remove
                            </button>
                          )}
                        </div>
                        <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-4">
                          <div>
                            <label
                              htmlFor={`${item.id}-sku`}
                              className={labelClass}
                            >
                              SKU
                            </label>
                            <input
                              id={`${item.id}-sku`}
                              type="text"
                              value={item.sku}
                              onChange={(e) =>
                                handleItemChange(item.id, "sku", e.target.value)
                              }
                              className={fieldClass}
                            />
                          </div>
                          <div>
                            <label
                              htmlFor={`${item.id}-commodity`}
                              className={labelClass}
                            >
                              Commodity code
                            </label>
                            <input
                              id={`${item.id}-commodity`}
                              type="text"
                              value={item.commodityCode}
                              onChange={(e) =>
                                handleItemChange(
                                  item.id,
                                  "commodityCode",
                                  e.target.value,
                                )
                              }
                              className={fieldClass}
                            />
                          </div>
                          <div>
                            <label
                              htmlFor={`${item.id}-description`}
                              className={labelClass}
                            >
                              Description
                            </label>
                            <input
                              id={`${item.id}-description`}
                              type="text"
                              value={item.description}
                              onChange={(e) =>
                                handleItemChange(
                                  item.id,
                                  "description",
                                  e.target.value,
                                )
                              }
                              className={fieldClass}
                            />
                          </div>
                          <div>
                            <label
                              htmlFor={`${item.id}-quantity`}
                              className={labelClass}
                            >
                              Item Quantity
                            </label>
                            <input
                              id={`${item.id}-quantity`}
                              type="number"
                              min="1"
                              value={item.quantity}
                              onChange={(e) =>
                                handleItemChange(
                                  item.id,
                                  "quantity",
                                  e.target.value,
                                )
                              }
                              className={fieldClass}
                            />
                          </div>
                          <div>
                            <label
                              htmlFor={`${item.id}-weight`}
                              className={labelClass}
                            >
                              Item Weight ({unitLabel})
                            </label>
                            <input
                              id={`${item.id}-weight`}
                              ref={itemIndex === 0 ? firstItemWeightRef : undefined}
                              type="number"
                              step="0.01"
                              value={item.weight}
                              onChange={(e) =>
                                handleItemChange(
                                  item.id,
                                  "weight",
                                  e.target.value,
                                )
                              }
                              className={fieldClass}
                            />
                          </div>
                          <div>
                            <label
                              htmlFor={`${item.id}-value`}
                              className={labelClass}
                            >
                              Item value
                            </label>
                            <input
                              id={`${item.id}-value`}
                              type="number"
                              step="0.01"
                              value={item.value}
                              onChange={(e) =>
                                handleItemChange(item.id, "value", e.target.value)
                              }
                              className={fieldClass}
                            />
                          </div>
                          <div>
                            <label
                              htmlFor={`${item.id}-currency`}
                              className={labelClass}
                            >
                              Currency
                            </label>
                            <SelectField
                              id={`${item.id}-currency`}
                              value={item.currency}
                              onChange={(e) =>
                                handleItemChange(
                                  item.id,
                                  "currency",
                                  e.target.value,
                                )
                              }
                              disabled={itemIndex > 0}
                              className="disabled:cursor-not-allowed disabled:opacity-50"
                            >
                              <option value="GBP">GBP - £</option>
                              <option value="USD">USD - $</option>
                              <option value="EUR">EUR - €</option>
                              <option value="CAD">CAD - $</option>
                              <option value="AUD">AUD - $</option>
                              <option value="JPY">JPY - ¥</option>
                            </SelectField>
                            {itemIndex > 0 && (
                              <p className={hintClass}>
                                Locked to Item 1 currency
                              </p>
                            )}
                          </div>
                          <div>
                            <label
                              htmlFor={`${item.id}-origin`}
                              className={labelClass}
                            >
                              Country of origin
                            </label>
                            <SelectField
                              id={`${item.id}-origin`}
                              value={item.countryOfOrigin}
                              onChange={(e) =>
                                handleItemChange(
                                  item.id,
                                  "countryOfOrigin",
                                  e.target.value,
                                )
                              }
                            >
                              {COUNTRY_OPTIONS.map((country) => (
                                <option key={country.code} value={country.code}>
                                  {country.name}
                                </option>
                              ))}
                            </SelectField>
                          </div>
                        </div>
                        <div className="mt-4">
                          <label
                            htmlFor={`${item.id}-manufacturer`}
                            className={labelClass}
                          >
                            Manufacturer details
                          </label>
                          <textarea
                            id={`${item.id}-manufacturer`}
                            value={item.manufacturerDetails}
                            onChange={(e) =>
                              handleItemChange(
                                item.id,
                                "manufacturerDetails",
                                e.target.value,
                              )
                            }
                            className={`${textareaClass} min-h-[70px]`}
                            placeholder="Factory info, batch numbers, etc."
                          />
                        </div>
                      </div>
                    ))}

                    <button
                      type="button"
                      onClick={addItem}
                      className={addButtonClass}
                    >
                      <Plus className="h-4 w-4" aria-hidden />
                      Add Another Item
                    </button>
                  </div>

                  {/* Totals Summary */}
                  <div>
                    <h3 className={questionClass}>Totals</h3>
                    <div className="grid grid-cols-1 gap-4 sm:grid-cols-3">
                      <div className={weightTileClass}>
                        <p className="text-sm font-semibold text-[#1F447B]">
                          Total Item Weight
                        </p>
                        <p className="mt-1 flex items-baseline gap-2">
                          <span className="text-2xl font-semibold text-[#1F447B]">
                            {totalItemWeight.toFixed(2)}
                          </span>
                          <span className="text-sm font-medium text-[#324A6D]">
                            {unitLabel}
                          </span>
                        </p>
                        <p className={hintClass}>Items (quantity × weight)</p>
                      </div>
                      <div className={weightTileClass}>
                        <p className="text-sm font-semibold text-[#1F447B]">
                          Total {packageNoun} Weight
                        </p>
                        <p className="mt-1 flex items-baseline gap-2">
                          <span className="text-2xl font-semibold text-[#1F447B]">
                            {totalPackageWeight.toFixed(2)}
                          </span>
                          <span className="text-sm font-medium text-[#324A6D]">
                            {unitLabel}
                          </span>
                        </p>
                        <p className={hintClass}>
                          {packageNoun}s (quantity × weight)
                        </p>
                      </div>
                      <div
                        className={`${totalTileClass} border-[#1F447B]/15`}
                      >
                        <p className="text-sm font-semibold text-[#1F447B]">
                          Total Item Value
                        </p>
                        <p className="mt-1 flex items-baseline gap-2">
                          <span className="text-2xl font-semibold text-[#1F447B]">
                            {formatCurrency(baseCurrency, totalItemValue)}
                          </span>
                          <span className="text-xs font-medium uppercase tracking-wide text-[#324A6D]/70">
                            {baseCurrency}
                          </span>
                        </p>
                        <p className={hintClass}>Items (quantity × value)</p>
                      </div>
                    </div>
                    {weightValidationError && (
                      <p
                        role="alert"
                        aria-live="assertive"
                        className="mt-4 rounded-md border-2 border-[#E53935]/40 bg-[#E53935]/5 px-4 py-3 text-sm font-medium text-[#E53935]"
                      >
                        Total item weight ({totalItemWeight.toFixed(2)}{" "}
                        {unitLabel}) exceeds total {packageNoun.toLowerCase()}{" "}
                        weight ({totalPackageWeight.toFixed(2)} {unitLabel}).
                        Adjust weights or add {packageNoun.toLowerCase()}s
                        before booking.
                      </p>
                    )}
                  </div>
                </FormSection>

                <FormSection
                  {...steps.stepProps(5)}
                  title="Reference Details"
                  description="Your own references, so the booking matches your records."
                >
                  <div className="grid grid-cols-1 gap-5 sm:grid-cols-2">
                    <div>
                      <label htmlFor="customerReference" className={labelClass}>
                        Customer Reference
                      </label>
                      <input
                        id="customerReference"
                        type="text"
                        name="customerReference"
                        value={formData.customerReference}
                        onChange={handleInputChange}
                        placeholder="Customer reference"
                        className={fieldClass}
                      />
                    </div>
                    <div>
                      <label
                        htmlFor="customerReference2"
                        className={labelClass}
                      >
                        Customer Reference 2
                      </label>
                      <input
                        id="customerReference2"
                        type="text"
                        name="customerReference2"
                        value={formData.customerReference2}
                        onChange={handleInputChange}
                        placeholder="Secondary reference"
                        className={fieldClass}
                      />
                    </div>
                    <div>
                      <label htmlFor="orderNumber" className={labelClass}>
                        Order Number
                      </label>
                      <input
                        id="orderNumber"
                        type="text"
                        name="orderNumber"
                        value={formData.orderNumber}
                        onChange={handleInputChange}
                        placeholder="PO / Order #"
                        className={fieldClass}
                      />
                    </div>
                    <div>
                      <label htmlFor="invoiceNumber" className={labelClass}>
                        Invoice Number
                      </label>
                      <input
                        id="invoiceNumber"
                        type="text"
                        name="invoiceNumber"
                        value={formData.invoiceNumber}
                        onChange={handleInputChange}
                        placeholder="Invoice #"
                        className={fieldClass}
                      />
                    </div>
                  </div>
                </FormSection>

                <FormSection
                  {...steps.stepProps(6)}
                  title="Additional Options"
                  description="Extra services and handling requirements for this shipment."
                >
                  <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
                    <OptionToggle
                      name="residentialAddress"
                      checked={formData.residentialAddress}
                      onChange={handleInputChange}
                      title="Residential Address"
                      description="Delivery to a residential location"
                    />
                    <OptionToggle
                      name="requestPickup"
                      checked={formData.requestPickup}
                      onChange={handleInputChange}
                      title="Request Pickup"
                      description="Schedule a pickup from your location"
                    />
                    <OptionToggle
                      name="dangerousGoods"
                      checked={formData.dangerousGoods}
                      onChange={handleInputChange}
                      title="Dangerous Goods"
                      description="Contains hazardous materials"
                    />
                    <OptionToggle
                      name="requiresInsurance"
                      checked={formData.requiresInsurance}
                      onChange={handleInputChange}
                      title="Requires Insurance"
                      description="Add insurance coverage"
                    />
                    <OptionToggle
                      name="uploadDocuments"
                      checked={formData.uploadDocuments}
                      onChange={handleInputChange}
                      title="Upload Your Own Documents"
                      description="Attach commercial invoice or other shipping docs"
                    />
                    <OptionToggle
                      name="emailNotifications"
                      checked={formData.emailNotifications}
                      onChange={handleInputChange}
                      title="Additional Email Notifications"
                      description="Send shipment updates to up to 5 emails"
                    />
                  </div>

                  {formData.requestPickup && (
                    <div>
                      <h3 className={questionClass}>Pickup Details</h3>
                      <div className="grid grid-cols-1 gap-5 sm:grid-cols-2">
                        <div>
                          <label htmlFor="pickupDate" className={labelClass}>
                            Pickup Date <Required />
                          </label>
                          <input
                            id="pickupDate"
                            type="date"
                            name="pickupDate"
                            value={formData.pickupDate}
                            onChange={handleInputChange}
                            className={fieldClass}
                            required
                          />
                        </div>
                        <div>
                          <label
                            htmlFor="pickupTimeStart"
                            className={labelClass}
                          >
                            Time Range (Local Time) <Required />
                          </label>
                          <div className="flex items-center gap-3">
                            <input
                              id="pickupTimeStart"
                              type="time"
                              name="pickupTimeStart"
                              aria-label="Pickup window start"
                              value={formData.pickupTimeStart}
                              onChange={handleInputChange}
                              className={fieldClass}
                              required
                            />
                            <ArrowRight
                              className="h-4 w-4 shrink-0 text-[#324A6D]"
                              aria-hidden
                            />
                            <input
                              type="time"
                              name="pickupTimeEnd"
                              aria-label="Pickup window end"
                              value={formData.pickupTimeEnd}
                              onChange={handleInputChange}
                              className={fieldClass}
                              required
                            />
                          </div>
                        </div>
                        <div className="sm:col-span-2">
                          <label
                            htmlFor="pickupInstructions"
                            className={labelClass}
                          >
                            Pickup Instructions
                          </label>
                          <textarea
                            id="pickupInstructions"
                            name="pickupInstructions"
                            value={formData.pickupInstructions}
                            onChange={handleInputChange}
                            className={`${textareaClass} min-h-[80px]`}
                            placeholder="e.g., Call upon arrival, loading dock at rear"
                          />
                        </div>
                      </div>
                    </div>
                  )}

                  {formData.dangerousGoods && (
                    <div>
                      <label
                        htmlFor="dangerousGoodsCategory"
                        className={labelClass}
                      >
                        Dangerous Goods Category <Required />
                      </label>
                      <SelectField
                        id="dangerousGoodsCategory"
                        name="dangerousGoodsCategory"
                        value={formData.dangerousGoodsCategory}
                        onChange={handleInputChange}
                        required
                      >
                        <option value="">Select Category</option>
                        <option value="DGR">DGR | Dangerous Goods</option>
                        <option value="DRY_ICE">DRY_ICE | Dry Ice</option>
                        <option value="LITHIUM">LITHIUM | Lithium Battery</option>
                      </SelectField>
                      <p className="mt-2 flex items-start gap-1.5 text-xs text-[#324A6D]/80">
                        <Info
                          className="mt-px h-3.5 w-3.5 shrink-0 text-[#EB993C]"
                          aria-hidden
                        />
                        Further documentation will be required prior to
                        completion of shipment.
                      </p>
                    </div>
                  )}

                  {formData.requiresInsurance && (
                    <div>
                      <h3 className={questionClass}>Insurance Details</h3>
                      <div className="grid grid-cols-1 gap-5 sm:grid-cols-2">
                        <div>
                          <label htmlFor="insuranceValue" className={labelClass}>
                            Insurance Value <Required />
                          </label>
                          <input
                            id="insuranceValue"
                            type="number"
                            name="insuranceValue"
                            value={formData.insuranceValue}
                            onChange={handleInputChange}
                            className={fieldClass}
                            step="0.01"
                            required
                          />
                        </div>
                        <div>
                          <label
                            htmlFor="insuranceCurrency"
                            className={labelClass}
                          >
                            Currency
                          </label>
                          <SelectField
                            id="insuranceCurrency"
                            name="insuranceCurrency"
                            value={formData.insuranceCurrency}
                            onChange={handleInputChange}
                            required
                          >
                            <option value="GBP">GBP - British Pound</option>
                            <option value="USD">USD - US Dollar</option>
                            <option value="EUR">EUR - Euro</option>
                            <option value="CAD">CAD - Canadian Dollar</option>
                            <option value="AUD">AUD - Australian Dollar</option>
                            <option value="CHF">CHF - Swiss Franc</option>
                            <option value="JPY">JPY - Japanese Yen</option>
                          </SelectField>
                        </div>
                      </div>
                    </div>
                  )}

                  {formData.uploadDocuments && (
                    <div>
                      <h3 className={questionClass}>
                        Upload Documents
                        {documents.length > 0 && (
                          <span className="ml-2 text-sm font-medium text-[#324A6D]/70">
                            {documents.length} file
                            {documents.length !== 1 ? "s" : ""}
                          </span>
                        )}
                      </h3>
                      <label
                        className={`${addButtonClass} cursor-pointer focus-within:border-[#EB993C] focus-within:text-[#EB993C]`}
                      >
                        <Paperclip className="h-4 w-4" aria-hidden />
                        Select files
                        <input
                          type="file"
                          multiple
                          onChange={handleFileChange}
                          className="sr-only"
                        />
                      </label>
                      {documents.length > 0 && (
                        <ul className="mt-3 space-y-2">
                          {documents.map((f, i) => (
                            <li
                              key={`${f.name}-${i}`}
                              className="flex items-center justify-between gap-3 rounded-md border-2 border-[#1F447B]/15 px-4 py-2"
                            >
                              <span className="min-w-0 flex-1 truncate text-sm text-[#324A6D]">
                                {f.name} ({Math.round(f.size / 1024)} KB)
                              </span>
                              <button
                                type="button"
                                onClick={() => removeDocument(i)}
                                className={removeButtonClass}
                              >
                                <X className="h-4 w-4" aria-hidden />
                                Remove
                              </button>
                            </li>
                          ))}
                        </ul>
                      )}
                      <p className={hintClass}>
                        PDFs, images, or other relevant shipping documents.
                      </p>
                    </div>
                  )}

                  {formData.emailNotifications && (
                    <div>
                      <h3 className={questionClass}>
                        Additional Email Notifications
                      </h3>
                      <div className="space-y-3">
                        {notifyEmails.map((email, idx) => (
                          <div key={idx} className="flex items-center gap-3">
                            <input
                              type="email"
                              aria-label={`Notification email ${idx + 1}`}
                              value={email}
                              onChange={(e) =>
                                handleNotifyEmailChange(idx, e.target.value)
                              }
                              className={fieldClass}
                              placeholder={`email ${idx + 1}`}
                            />
                            {notifyEmails.length > 1 && (
                              <button
                                type="button"
                                onClick={() => removeNotifyEmail(idx)}
                                className={`${removeButtonClass} shrink-0`}
                              >
                                <X className="h-4 w-4" aria-hidden />
                                Remove
                              </button>
                            )}
                          </div>
                        ))}
                        {notifyEmails.length < 5 && (
                          <button
                            type="button"
                            onClick={addNotifyEmail}
                            className={addButtonClass}
                          >
                            <Plus className="h-4 w-4" aria-hidden />
                            Add another email
                          </button>
                        )}
                        <p className={hintClass}>Up to 5 recipients.</p>
                      </div>
                    </div>
                  )}
                </FormSection>

                <StepActions
                  {...steps.actionProps}
                  submitLabel="Book Shipment"
                  busyLabel={isSubmitting ? "Booking…" : undefined}
                />
              </form>
            </CaptchaLocked>
          </div>
        </section>
      </main>
    </div>
  );
}
