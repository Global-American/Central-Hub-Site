import Link from "next/link";
import LegalPage, { type LegalSection } from "@/components/legal-page";

// The text on this page is the "Terms & Conditions 2026" contract document
// (last updated March 2026), carried over word for word. It is legal text:
// do not reword, reorder or renumber it here. Changes come from the signed
// document, and the clause numbers ("Condition 7.2") must keep matching it.

export const metadata = {
  title: "Terms and Conditions - Global American LLC",
  description:
    "The terms and conditions of contract and use for Global American LLC: orders, charges, liability, delivery and warehousing.",
};

type Clause = {
  /** Lead-in that names the clause, with its punctuation, e.g. "Offer:" */
  label?: string;
  text?: React.ReactNode;
  /** Sub-clauses: (a), (b) under a numbered clause, then i., ii. */
  children?: Clause[];
};

type TermsSection = {
  id: string;
  title: string;
  /** Unnumbered sentence that opens the section, before clause x.1 */
  lead?: React.ReactNode;
  clauses: Clause[];
};

const ROMAN = ["i", "ii", "iii", "iv", "v", "vi", "vii", "viii", "ix", "x"];

// Numbering scheme of the source document: 3.1, then (a), then i.
function clauseNumber(section: number, depth: number, index: number) {
  if (depth === 0) return `${section}.${index + 1}`;
  if (depth === 1) return `(${String.fromCharCode(97 + index)})`;
  return `${ROMAN[index]}.`;
}

function Clauses({
  section,
  items,
  depth = 0,
}: {
  /** Number of the section these clauses belong to, e.g. 3 */
  section: number;
  items: Clause[];
  depth?: number;
}) {
  return (
    <ol className="legal-clauses">
      {items.map((clause, index) => {
        const number = clauseNumber(section, depth, index);
        return (
          <li
            key={number}
            // Top-level clauses can be linked to, e.g. /terms#clause-7-2
            id={depth === 0 ? `clause-${section}-${index + 1}` : undefined}
          >
            <span className="legal-clause-number">{number}</span>
            <div>
              <p>
                {clause.label && <strong>{clause.label}</strong>}
                {clause.label && clause.text ? " " : null}
                {clause.text}
              </p>
              {clause.children && (
                <Clauses
                  section={section}
                  items={clause.children}
                  depth={depth + 1}
                />
              )}
            </div>
          </li>
        );
      })}
    </ol>
  );
}

// Section 1 of the document: each defined term and its meaning
const definitions: { term: string; meaning: React.ReactNode }[] = [
  {
    term: "“Charges”",
    meaning: (
      <>
        Our charges for the provision of the Services;
      </>
    ),
  },
  {
    term: "“Collection Point”",
    meaning: (
      <>
        the address set out in the Order for the collection of the Goods by Us
        or the Courier (as applicable);
      </>
    ),
  },
  {
    term: "“Conditions”",
    meaning: (
      <>
        the terms and conditions for the provision of Services, as set out in
        this document, together with any Special Conditions;
      </>
    ),
  },
  {
    term: "“Contract”",
    meaning: (
      <>
        the contract between Us and You for the provision of the Services, on
        the Conditions;
      </>
    ),
  },
  {
    term: "“Courier”",
    meaning: (
      <>
        the Person who collects the Goods (either from Us or from You) and
        delivers the Goods to Customers on Your behalf;
      </>
    ),
  },
  {
    term: "“Customer”",
    meaning: (
      <>
        any Person with whom You have contracted for the delivery of Goods;
      </>
    ),
  },
  {
    term: "“Delivery Address”",
    meaning: (
      <>
        the address set out in the Order for the delivery of Goods by the
        Courier to Your Customer;
      </>
    ),
  },
  {
    term: "“E. Commerce Service”",
    meaning: (
      <>
        where We facilitate the collection of Goods from You, and arrange for
        their onward transmission by a Courier;
      </>
    ),
  },
  {
    term: "“Express Service”",
    meaning: (
      <>
        where We organize the collection and delivery of Goods for You by
        Couriers;
      </>
    ),
  },
  {
    term: "“Goods”",
    meaning: (
      <>
        items or products You require Us to collect via Our courier partners,
        and deliver to Customers (dependent on the relevant Service selected);
      </>
    ),
  },
  {
    term: "“Loss”",
    meaning: (
      <>
        includes (without limitation) loss by reason of theft, destruction,
        damage, unavailability, contamination, or deterioration, any loss
        arising from delay, non-delivery, mis-delivery, or any consequential,
        special, indirect, incidental or punitive damage or loss of profits or
        other form of economic loss, however arising;
      </>
    ),
  },
  {
    term: "“Order”",
    meaning: (
      <>
        the document or communication produced by You containing (among other
        things) the matters listed in Condition 3.3;
      </>
    ),
  },
  {
    term: "“Person”",
    meaning: (
      <>
        any individual, body corporate, limited liability partnership,
        governmental body or any entity having a separate legal personality;
      </>
    ),
  },
  {
    term: "“Services”",
    meaning: (
      <>
        the performance of a task or activity by Us for You; the provision of
        either the E. Commerce Service, Express Service, or Warehousing (as
        applicable);
      </>
    ),
  },
  {
    term: "“Site”",
    meaning: (
      <>
        any of Our premises &ndash; locations will be made available upon
        request
      </>
    ),
  },
  {
    term: "“Special Conditions”",
    meaning: (
      <>
        any Conditions relating to the Services which are set out in the Order
        and which are material to the provision of the Services;
      </>
    ),
  },
  {
    term: "“Tariff”",
    meaning: (
      <>
        the tariff for Our Charges and other Services and special arrangements
        as notified to You on opening an account with Us, and periodically
        notified to You thereafter;
      </>
    ),
  },
  {
    term: "“Warehousing Service”",
    meaning: (
      <>
        the storage or Goods
      </>
    ),
  },
  {
    term: "“Website”",
    meaning: (
      <>
        refers to{" "}
        <a href="https://www.globalamerican.us">www.globalamerican.us</a>
      </>
    ),
  },
  {
    term: "“Writing”",
    meaning: (
      <>
        written documents, or email communication, or communication through Our
        online shipping portal.
      </>
    ),
  },
];

// Sections 2 to 11. Section numbers come from the order here, so a section
// added or moved changes every number after it.
const termsSections: TermsSection[] = [
  {
    id: "acceptance",
    title: "Acceptance of Terms of Service",
    clauses: [
      {
        label: "Accurate Information:",
        text: (
          <>
            By registering for the Services, You agree to provide and maintain
            true, accurate, current and complete information about yourself as
            prompted by the Services&rsquo; registration form. Our collection
            and processing of registration data and certain other information
            about You are governed by
            our <Link href="/privacy">Privacy Policy</Link>.
          </>
        ),
      },
      {
        label: "Modification:",
        text: (
          <>
            You acknowledge and agree that We may change or otherwise modify the
            Terms of Service in the future, such changes and modifications shall
            become effective immediately upon posting to the Website. You
            understand and agree that Your continued access or use of this
            Website after such change or modification constitutes Your
            acceptance of the changed or modified Terms of Service. You agree to
            periodically review the most current version of these Terms of
            Service as posted on the Website.
          </>
        ),
      },
      {
        label: "Additional Terms:",
        text: (
          <>
            You agree and acknowledge that You may be subject to additional
            terms applicable to certain Services provided by Us that may be
            attached to such Services from time to time. All such terms are
            hereby incorporated by reference into these Terms of Service.
          </>
        ),
      },
      {
        label: "Termination:",
        text: (
          <>
            In the event that You commit any breach or violation of any terms
            and conditions under Our Terms of Service, We shall be entitled to
            immediately terminate Our Services, suspend Your Account, and/or may
            take other legal action at Our disposal.
          </>
        ),
      },
      {
        label: "Third-Party Vendor:",
        text: (
          <>
            If the usage of any Services not provided by Us directly (including,
            without limitation, warehousing Services) requires You to enter into
            a separate legally binding service agreement with a third-party
            service provider, You acknowledge and agree that We do not assume
            any liability whatsoever for acts, errors, or omissions (including,
            without limitation, any negligence or willful misconduct) of any
            third-party service providers with whom You or any of Your
            affiliates may contract, regardless of the purpose.
          </>
        ),
      },
    ],
  },
  {
    id: "contract",
    title: "Contract",
    clauses: [
      {
        label: "Offer:",
        text: (
          <>
            The Order constitutes an offer to request provision of the Services.
          </>
        ),
      },
      {
        label: "Encompass:",
        text: (
          <>
            The Contract comprises these Conditions and the Order (which forms
            part of the Contract for all purposes).
          </>
        ),
      },
      {
        label: "Details of Order:",
        text: (
          <>
            The Order must be given to Us in Writing and contain (at a minimum)
            the following instructions:
          </>
        ),
        children: [
          {
            text: (
              <>
                whether You require the Express Service or the E. Commerce
                Service;
              </>
            ),
          },
          {
            text: (
              <>
                the kind of Goods and descriptions or classifications (i.e.,
                dangerous goods);
              </>
            ),
          },
          {
            text: (
              <>
                the value of Goods (cost not retail value);
              </>
            ),
          },
          {
            text: (
              <>
                the type of packing with contents, numbers, quantity and weight
                (gross/net) or packages;
              </>
            ),
          },
          {
            text: (
              <>
                a complete Delivery Address (including zip code);
              </>
            ),
          },
          {
            text: (
              <>
                the address of the shipper/consignee (for Express Services);
              </>
            ),
          },
          {
            text: (
              <>
                the method of transportation, including but not limited to sea,
                air, road, rail, express, and containerized cargo. (for Express
                Services);
              </>
            ),
          },
          {
            text: (
              <>
                the Collection Point;
              </>
            ),
          },
          {
            text: (
              <>
                any Special Conditions;
              </>
            ),
          },
          {
            text: (
              <>
                Your choice of Courier (if applicable);
              </>
            ),
          },
          {
            text: (
              <>
                any special instructions in respect of customs clearance,
                issuance of documents, etc.
              </>
            ),
          },
        ],
      },
      {
        label: "Accuracy:",
        text: (
          <>
            It is Your responsibility to transmit the information set out above
            correctly and completely. We will have no responsibility for delay
            or failure of delivery to Your Customers if you fail provide the
            above information accurately and expeditiously.
          </>
        ),
      },
      {
        label: "Formation:",
        text: (
          <>
            No contract shall have been formed until the offer constituted by
            Condition 3.1 has been accepted by Us (and such acceptance may be
            made orally but must thereafter be promptly confirmed in Writing by
            Us). We will notify You of Our Charges at that time and unless You
            notify Us within 24 hours to the contrary, those Charges will apply
            to the Contract.
          </>
        ),
      },
      {
        label: "Acceptance of Terms:",
        text: (
          <>
            Only these Conditions apply to the Contract, and to any and any
            other contracts or arrangements between Us and You for the provision
            of any Services, except to the extent that the parties specifically
            agree in Writing to additional or alternate conditions in any future
            contracts.
          </>
        ),
        children: [
          {
            text: (
              <>
                These Conditions override any other terms, conditions or
                warranties You may seek to impose; and, these Conditions
                supersede any previous terms and conditions which may have
                previously regulated dealing between Us and You;
              </>
            ),
          },
          {
            text: (
              <>
                Your acceptance of the Services (or any part thereof) shall be
                conclusive evidence that these Conditions are accepted by You
              </>
            ),
          },
          {
            text: (
              <>
                No amendment or variation to the Contract or a future Contract
                is valid unless agreed to in Writing by Us.
              </>
            ),
          },
        ],
      },
      {
        label: "Cancellation before Collection:",
        text: (
          <>
            If You wish to cancel the Contract before the Goods have been
            collected by Us or the Courier (as applicable), You may do so by
            giving Us notice in Writing to that effect at least 24 hours prior
            to planned collection and subject to You paying Our reasonable
            administrative costs and aborted transport costs relating thereto.
            Contracts cannot be cancelled once the Goods have been collected
            from the Collection Point.
          </>
        ),
      },
      {
        label: "Update:",
        text: (
          <>
            We reserve the right to amend the Conditions from time to time by
            giving You 28 days&rsquo; notice in Writing of Our intent to
            implement any such amendment. If You do not agree to Our proposed
            amendment, You must notify Us in Writing of Your objections within
            10 days of the date of Our amendment notice. If You do not do so
            within that time period, You will be deemed to have agreed to and
            accepted Our amendment to the Conditions as notified to You, which
            will take effect on the date which is 28 days after the date of Our
            notice of amendment.
          </>
        ),
      },
    ],
  },
  {
    id: "our-responsibility",
    title: "Our Responsibility",
    clauses: [
      {
        label: "Reasonableness:",
        text: (
          <>
            We will use all reasonable efforts to ensure that the Services (both
            by Us at the Site and by the Courier) are performed with all
            reasonable skill and care.
          </>
        ),
      },
      {
        label: "Online Portal:",
        text: (
          <>
            We will use reasonable efforts to ensure that You have access to Our
            online portal which will contain a dashboard of live data relating
            to Your shipments, so You will be able to maintain full visibility
            of Your Goods through delivery to Your Customer. However, We accept
            no liability if Our command portal is unavailable for technical or
            other reasons, or You are unable to access or use data or reports
            due to incompatible software.
          </>
        ),
      },
    ],
  },
  {
    id: "your-obligations",
    title: "Your Obligations",
    clauses: [
      {
        label: "Authorized to Contract:",
        text: (
          <>
            You acknowledge to Us that You are either the owner of the Goods, or
            duly authorized by the owner to accept these Conditions in relation
            to the Goods on the owner&rsquo;s behalf (including, without
            prejudice to the generality of the foregoing, the authority of the
            owner to release the Goods to the Customer).
          </>
        ),
      },
      {
        label: "Complete Information:",
        text: (
          <>
            You must inform Us at the time of placing Your Order with Us of all
            relevant matters concerning the Goods, or their storage or handling,
            including (by way of illustration and not limitation) any special
            precautions that are required to be taken because of the nature,
            weight, condition or composition or character of the Goods, together
            with any statutory or other legislative duties relating to the Goods
            with which either We or the Courier will need to comply. We will
            have no liability to You should any Loss, damage or other harm occur
            to any Goods on account of Your failure to provide Us with complete
            and accurate information concerning the Goods and their storage and
            handling.
          </>
        ),
      },
      {
        label: "Addresses:",
        text: (
          <>
            You will provide Us with all relevant information relating to the
            Collection Point, and the Delivery Address. We reserve the right to
            levy additional Charges should any such information prove incomplete
            or inaccurate (including, but not limited to, Charges for storage
            until the Goods are actually collected, or delivered, and the costs
            of redelivery).
          </>
        ),
      },
      {
        label: "Collection:",
        text: (
          <>
            You will ensure that Goods are ready for collection by Our couriers,
            securely and properly packed, compliant with all relevant statutory
            or legislative requirements relating to the Goods. The Goods must be
            received by Us in such condition so as to be safely handled, stored
            and carried by Us.
          </>
        ),
      },
      {
        label: "Indemnification:",
        text: (
          <>
            It is Your responsibility to ensure that Goods do not cause injury,
            damage, contamination or deterioration to any Person or property and
            You will fully and effectively indemnify Us and hold Us harmless on
            demand for any Loss We may incur or suffer on account of Goods which
            are hazardous, or which cause harm to human health or the
            environment, or damage to property, or where an action or claim for
            damages is instituted against Us, or We are fined or otherwise
            penalized by any relevant authority on account of Our dealing with
            the Goods or Our breach of any relevant statutory obligation.
          </>
        ),
      },
      {
        label: "Nonoffensive Material:",
        text: (
          <>
            You promise Us that none of the Goods are illegal or constitute
            offensive materials (whether by virtue of being pornographic,
            racist, blasphemous or calculated or likely to cause offense to
            others).
          </>
        ),
      },
      {
        label: "Licenses & Documentation:",
        text: (
          <>
            You will be solely responsible for obtaining any necessary import or
            export licenses or other documents in respect of the Goods. Further,
            You will be responsible for ensuring that the packaging for the
            Goods (including shipping labels with the appropriate bar codes) is
            properly addressed and completed.
          </>
        ),
      },
      {
        label: "Freight Class:",
        text: (
          <>
            Freight Class is defined by the U.S. National Motor Freight Traffic
            Association (NMFTA) or National Motor Freight Classification (NMFC).
            You are responsible for the freight class declaration and its
            accuracy. A declaration of incorrect class may change the price
            schedule.
          </>
        ),
      },
      {
        label: "Labels:",
        text: (
          <>
            You must print out and correctly complete the Courier&rsquo;s
            pre-printed label (which is accessible via Our portal) and attach it
            to the correct item of Goods. We have no liability to You if You
            fail to do so. The label should be securely attached to the Goods,
            and any detachment of the label from the Goods shall be Your
            responsibility.
          </>
        ),
      },
      {
        label: "Restricted Commodities:",
        text: (
          <>
            International shipping of foodstuff, including wine and drugs (any
            edible item), edible animal byproducts, supplements, and other
            restricted commodities, is subject to detailed regulations.
            Violations of these regulations may result in detention,
            confiscation, or destruction of cargo, fines, and criminal charges.
            Your responsibilities include determining restricted commodities,
            providing proper documentation, and obtaining the necessary licenses
            and permits. Any costs and fees that may occur on prohibited
            commodities are on Your account. We shall not be liable for any
            Loss, damage, or destruction of such prohibited product.
          </>
        ),
      },
    ],
  },
  {
    id: "disclaimers",
    title: "Disclaimers",
    clauses: [
      {
        label: "As Is:",
        text: (
          <>
            We endeavor to provide the Services in accordance with these Terms
            of Service. Users acknowledge that the Services and the Website are
            provided on an &ldquo;as is&ldquo; and &ldquo;as available&ldquo;
            basis. WE EXPRESSLY DISCLAIM ALL WARRANTIES OF ANY KIND, WHETHER
            EXPRESSED OR IMPLIED, INCLUDING, BUT NOT LIMITED TO, THE IMPLIED
            WARRANTY OF MERCHANTABILITY, FITNESS FOR A PARTICULAR PURPOSE AND
            NON-INFRINGEMENT FOR THE SERVICES, THE WEBSITE AND ANY THIRD-PARTY
            SERVICES. The use of the Services, Website, or third-party services
            shall be at Your own risk.
          </>
        ),
      },
      {
        label: "No Continuous Access:",
        text: (
          <>
            We do not guarantee continuous, uninterrupted or secure access to
            the Services. Operation of the Services may be interfered with by
            numerous factors outside of Our control. We will make reasonable
            efforts to process requests for receiving or shipping merchandise in
            a timely manner, but We make no representations or warranties
            regarding the amount of time needed to complete processing because
            Our Services are dependent upon many factors outside of Our control,
            such as delays caused by third parties. We are not liable for any
            direct, indirect, incidental damage, Loss of profit, goodwill, use,
            or data resulting from Our inability to provide the Service. We
            reserve the sole right to discontinue the Website and Our Services,
            including any of the Website&rsquo;s features, at any time with or
            without notice to You.
          </>
        ),
      },
      {
        label: "Other:",
        text: (
          <>
            You understand that We do not inspect Your goods nor do We take any
            responsibility for the business decisions that You make and
            implement through the Services. YOU ACKNOWLEDGE THAT WE ARE NOT THE
            MERCHANT OF RECORD, NOR THE IMPORTER OF RECORD, NOR ARE WE THE OWNER
            OF ANY PRODUCT SHIPPED BY YOU THROUGH OUR SERVICE.
          </>
        ),
      },
    ],
  },
  {
    id: "liability",
    title: "Liability",
    clauses: [
      {
        label: "Third-Party Liability:",
        text: (
          <>
            We are not liable for the acts and omissions of third parties, such
            as (but not limited to) Couriers, warehousemen, stevedores, port
            authorities and other freight forwarders, unless it can be proven We
            have failed to exercise reasonable diligence in selecting or
            instructing such parties.
          </>
        ),
      },
      {
        label: "Limitation of Liability:",
        children: [
          {
            text: (
              <>
                These Conditions apply whenever a claim is made against Us or
                the Courier. If, and to the extent, that Loss is directly caused
                by Our gross negligence, willful act, or material breach of the
                Contract, then Our liability to You in respect of such Loss
                shall be limited to the lowest amount of the following:
              </>
            ),
            children: [
              {
                text: (
                  <>
                    the actual amount of any Loss suffered by You (excluding any
                    consequential or incidental damages which You allege to have
                    incurred);
                  </>
                ),
              },
              {
                text: (
                  <>
                    the Charges relating to the specific Goods covered by the
                    Contract for which a claim is made; or
                  </>
                ),
              },
              {
                text: (
                  <>
                    the dollar amount of insurance coverage for the claim
                    provided by the Courier to Us.
                  </>
                ),
              },
            ],
          },
          {
            text: (
              <>
                The limitations set out in Condition 7.2 shall remain in effect
                notwithstanding the termination of the Contract.
              </>
            ),
          },
          {
            text: (
              <>
                We will exercise reasonable skill and care in the provision of
                the Services.
              </>
            ),
          },
        ],
      },
      {
        label: "Waiver of Damages:",
        text: (
          <>
            OUR LIABILITY TO YOU SHALL BE LIMITED TO THE PROVISIONS OF CONDITION
            7.2 AND SHALL EXCLUDE ANY OTHER LIABILITY TO YOU OR ANY THIRD PARTY,
            WHETHER CONTRACTUAL, TORTIOUS OR OTHERWISE, AND ALL CONDITIONS, OR
            WARRANTIES WHATSOEVER CONCERNING THE SERVICES (WHETHER EXPRESS OR
            IMPLIED) ARE EXCLUDED TO THE FULLEST EXTENT PERMITTED BY LAW.
            WITHOUT PREJUDICE TO THE GENERALITY OF THE FOREGOING, IN NO
            CIRCUMSTANCES SHALL WE BE LIABLE FOR ANY SPECIAL, INDIRECT OR
            CONSEQUENTIAL LOSS OR DAMAGE OR ECONOMIC LOSS OF ANY NATURE,
            WHATSOEVER.
          </>
        ),
      },
      {
        label: "No Liability:",
        text: (
          <>
            We have no liability to You if:
          </>
        ),
        children: [
          {
            text: (
              <>
                You have incorrectly selected the Service You require, or the
                incorrect Courier to provide the Service You require; or
              </>
            ),
          },
          {
            text: (
              <>
                You have given Us the incorrect Delivery Address; or
              </>
            ),
          },
          {
            text: (
              <>
                You have given an item of Goods to the wrong Courier; or
              </>
            ),
          },
          {
            text: (
              <>
                any Goods do not carry Courier scans or labels and subsequently
                cannot be located; or
              </>
            ),
          },
          {
            text: (
              <>
                Goods are delivered outside of the Courier&rsquo;s official
                transit hours.
              </>
            ),
          },
        ],
      },
      {
        label: "Recipient of Goods:",
        text: (
          <>
            If the Courier has delivered the Goods, but the ultimate recipient
            of the Goods believes them to be faulty, defective or otherwise not
            in accordance with the Customer&rsquo;s order with You, then the
            Customer must discuss this issue directly with You. We will refer
            any claims made to Us by a Customer in these circumstances to You.
          </>
        ),
      },
      {
        label: "Notice of Faulty or Defective Goods:",
        text: (
          <>
            Unless We receive written notification with relevant supporting
            documents from You within 5 days of delivery of Goods to a Customer
            that those Goods are incorrect, incomplete, damaged or otherwise do
            not comply with the Customer&rsquo;s Order placed with You, or
            within 10 days of the processing date in the case of Goods which are
            missing or which have not been delivered, then the Goods will be
            deemed to have been properly delivered in accordance with Your
            instructions and You will be barred from bringing any claim against
            Us for any alleged failure in performance of the Services. Where a
            Loss or damage has been confirmed by the Courier, you will have 10
            days from the date on which such Loss or damage is confirmed to make
            a claim for such Loss or damage. Any such claim must include all
            relevant documentation with respect to the claim. The time period to
            make such claim shall be of the essence. You must notify Us of any
            potential complaint by emailing{" "}
            <a href="mailto:michael@globalamerican.us">michael@globalamerican.us</a>{" "}
            giving the full details of any issues forming the basis of such
            complaint. We shall then have reasonable time to investigate and
            respond.
          </>
        ),
        children: [
          {
            text: (
              <>
                You agree not to settle or resolve any claim from Your Customer,
                or admit liability to Your Customer, in respect of any claim
                concerning Our performance of the Services, without
              </>
            ),
            children: [
              {
                text: (
                  <>
                    having afforded Us that reasonable time to investigate, and
                  </>
                ),
              },
              {
                text: (
                  <>
                    without having received Our written permission to do so.
                  </>
                ),
              },
            ],
          },
          {
            text: (
              <>
                If You admit liability to Your Customer without Our written
                agreement, then any compensation or other monetary payment made
                to Your Customer by You shall be solely Your responsibility.
              </>
            ),
          },
        ],
      },
    ],
  },
  {
    id: "delivery-process",
    title: "Delivery Process",
    clauses: [
      {
        label: "Route:",
        text: (
          <>
            All rates are based on the most effective and efficient routing. To
            maximize Service and rate efficiencies, carrier and routing
            selection will be Our choice, unless specifically requested.
          </>
        ),
      },
      {
        label: "Timeframes are Estimates:",
        text: (
          <>
            Provided transit time ranges are estimates based on historic
            performance on a specific lane. There is no guarantee a shipment
            will move precisely within this range. Transit time in booking
            confirmations for international shipments CANNOT be guaranteed. If
            carriers announce changes in transit time, We will do Our best to
            inform shippers as soon as possible via email updates.
          </>
        ),
        children: [
          {
            text: (
              <>
                All shipments are subject to space and equipment availability.
              </>
            ),
          },
          {
            text: (
              <>
                Provided sailing and flight schedules as well as cargo cut-off
                days are subject to change.
              </>
            ),
          },
        ],
      },
      {
        label: "Delivery Unavailable:",
        text: (
          <>
            You agree and acknowledge that if Our Courier is unable to deliver
            the Goods on account of the Customer not being present, or the
            Courier being unable to gain entry to the Delivery Address, or for
            any other reason beyond the Courier&rsquo;s control (including, by
            way of illustration and not limitation, incorrect details as to the
            Delivery Address supplied by You), then Courier will return the
            Goods to the default shipping address associated with the account.
          </>
        ),
      },
      {
        label: "No Fault for Delayed Delivery:",
        text: (
          <>
            Although We shall use reasonable efforts to deliver Goods to Your
            Customers on the dates agreed by You with each such Customer, those
            dates are approximate only and We shall not be liable for any Loss
            arising from delivery on dates other than those originally agreed to
            by You with Your Customer. Time of delivery shall not be of the
            essence, and You shall not be entitled to cancel the Contract or
            withhold payment of Our Charges on account of any delay however
            caused.
          </>
        ),
      },
    ],
  },
  {
    id: "charges",
    title: "Charges",
    clauses: [
      {
        label: "Charges:",
        text: (
          <>
            Our Charges for the Services are detailed in the Tariff (or on Our
            booking portal if notified to You). Duty and taxes applied by the
            relevant tax authorities in any part of the world in connection with
            Our performance of the Services will be itemized and recharged to
            You and You will be liable to reimburse Us for these payments or
            amounts in full at the time Your payment for all other Charges is
            due to Us.
          </>
        ),
        children: [
          {
            label: "Fees:",
            text: (
              <>
                We have the right to charge or recharge You for any additional
                surcharges or fees levied by a Courier in respect of the
                delivery of any Goods.
              </>
            ),
          },
          {
            label: "Detention (Waiting Time) Charges:",
            text: (
              <>
                With pickup or line-haul Services, detention or waiting time
                Charges may occasionally occur. If detention Charges occur, We
                will forward these Charges to You, to be paid upon receipt of a
                copy of the carrier&apos;s invoice.
              </>
            ),
          },
        ],
      },
      {
        label: "Currency:",
        text: (
          <>
            All Charges are to be made in US dollars and (where applicable) are
            subject to sales or use taxes which shall be payable in addition to
            and at the time payment of Charges are due to Us.
          </>
        ),
        children: [
          {
            text: (
              <>
                All foreign Services are quoted based on exchange rates at the
                time of the quote and can change with or without notice at time
                of shipment.
              </>
            ),
          },
        ],
      },
      {
        label: "Right to Make Changes:",
        text: (
          <>
            We have the right to increase Our Charges, or withdraw or suspend
            any provision of the Services, with immediate effect, to account
            for:
          </>
        ),
        children: [
          {
            text: (
              <>
                any alterations to the Services requested by You after the date
                of the Contract, including material changes to the Goods from
                that agreed in the Order;
              </>
            ),
          },
          {
            text: (
              <>
                for increases in any costs outside of Our control (including,
                but not limited to, costs of postal services, external couriers,
                pallet networks, technology and raw materials);
              </>
            ),
          },
          {
            text: (
              <>
                any increases or variation in the audited weight and/or
                dimensions and/or accessorial Charges and/or any other
                associated Charges of a parcel when received by Us, compared to
                the weight/dimension and/or accessorial and/or any other
                associated Charges of that parcel as registered with Us at the
                time of booking the Services in respect of those Goods.
              </>
            ),
          },
        ],
      },
      {
        label: "Timing:",
        text: (
          <>
            The time for payment of Our Charges (and all other sums referred to
            in Section 9 is detailed in the Tariff. All payments must be made by
            Prepaid Credit card or in accordance with any other agreement made
            by Us with You. We may impose an administration charge, and charge
            for any additional costs incurred by Us in processing payments not
            made in accordance with this Condition.
          </>
        ),
      },
      {
        label: "Overdue Account:",
        text: (
          <>
            Interest on overdue invoices shall accrue (both before and after
            judgment) from the date such payment became due to the date of
            actual payment in full at a rate of 8% per annum calculated and
            compounded daily. You agree to reimburse Us for all costs and
            expenses (including, but not limited to, attorneys&rsquo; fees and
            all other legal costs) incurred by Us or on Our behalf in the
            collection of any overdue account. If You fail to make any payment
            due to Us on the due date, then without prejudice to any other right
            or remedy available to Us, We shall be entitled to cancel or suspend
            the Contract so far as any Services remain to be performed by Us. We
            reserve the right to waive the interest fees if We deem it
            appropriate to do so.
          </>
        ),
      },
      {
        label: "Set off:",
        text: (
          <>
            No right of set off shall exist in respect of any claim by You
            against Us unless and until such claim is accepted by Us in Writing.
            You are not entitled to withhold all or any part of any sum which
            has become due to Us under the Contract.
          </>
        ),
      },
      {
        label: "Insurance:",
        text: (
          <>
            No insurance coverage of any kind for the Goods (including, but not
            limited to, insurance for consequential Loss) is included in Our
            Charges unless specifically agreed by Us in Writing.
          </>
        ),
        children: [
          {
            text: (
              <>
                Goods may be insured by Us to the level of insurance coverage
                offered by each relevant Courier.
              </>
            ),
          },
          {
            text: (
              <>
                You may choose to purchase a higher level of insurance coverage,
                if available, by payment of an additional premium. Available
                levels of increased insurance coverage may be obtained via a
                request.
              </>
            ),
          },
        ],
      },
      {
        label: "Return Rates:",
        text: (
          <>
            As rates are variable, You hereby agree that any shipping Charges
            may be calculated based on the rate at the time the label is scanned
            by Us or a carrier in the mail stream, not at the time the label is
            printed.
          </>
        ),
      },
      {
        label: "Return Process:",
        text: (
          <>
            You acknowledge and agree that We may direct one or more third party
            global shipping provider(s) to oversee the processing, customs
            clearance, shipment and, to the extent applicable, the return of an
            item so long as Your shipment meets these terms and conditions and
            any other applicable third-party requirements.
          </>
        ),
      },
    ],
  },
  {
    id: "general-provisions",
    title: "General Provisions",
    clauses: [
      {
        label: "Force Majeure:",
        text: (
          <>
            We shall not be liable for any delay or failure to perform Our
            obligations under the Contract if such delay or failure results from
            any act of God, war, strikes, lock-out, explosion, civil
            disturbance, industrial action, fire, flood, drought, pandemic,
            tempest, Governmental ordered lock down, quasi-governmental action,
            default of suppliers or subcontractors, severe snow or ice, or any
            other event beyond Our reasonable control. Such delay or failure
            shall not constitute a breach of the Contract and We shall be
            entitled to a reasonable extension of time to perform Our
            obligations under the Contract in the event of an occurrence
            referred to in this Condition.
          </>
        ),
      },
      {
        label: "Correspondence By Email:",
        text: (
          <>
            Although We take all reasonable precautions in the scanning of
            emails and attachments before they leave Our network, We cannot
            accept liability for any special Loss (including, but not limited
            to, Loss of profit, Loss of expected future business, damages or
            expenses payable to a third party) arising from the alteration of
            the contents of any email or attachment, or as a result of any virus
            being passed on. It is Your responsibility to take all prudent
            safeguards in relation to the prevention of corruption of Your
            systems by viruses.
          </>
        ),
      },
      {
        label: "Notice:",
        text: (
          <>
            Routine communications concerning day to day operations between Us
            and You may be conducted by email or through Our online portal, but
            any other notice as referred to in these Conditions which is
            required or permitted to be given under these Conditions, by You to
            Us, shall be in Writing addressed to that party at its principal
            place of business, or such other place of business or address as may
            at the relevant time have been notified to the party giving the
            notice. In proving that a notice was validly given, evidence will be
            required to prove that delivery was made by hand, or that the
            envelope containing the notice was properly addressed, stamped and
            posted.
          </>
        ),
      },
      {
        label: "Severability:",
        text: (
          <>
            These Conditions are separate and severable and enforceable
            accordingly, and considered reasonable by You, but in the event that
            any Condition shall be found or held to be void, it shall be deemed
            severed from the Contract, and the remainder of the Contract shall
            continue in full force and effect and shall not be prejudiced or
            affected by the unenforceability or illegality of the Condition in
            question.
          </>
        ),
      },
      {
        label: "Law:",
        text: (
          <>
            The Contract shall be governed by the laws of the State of New
            Jersey and both You and We agree to submit to the exclusive
            jurisdiction of the state or federal courts in the State of New
            Jersey in the interpretation of this Contract or the resolution of
            any dispute arising under its terms.
          </>
        ),
      },
      {
        label: "Termination:",
        text: (
          <>
            Without prejudice to any other provision of these Conditions and the
            provision of the Services, We shall be entitled to terminate the
            Contract without liability on Our part if You:
          </>
        ),
        children: [
          {
            text: (
              <>
                shall commit any material breach of the Contract; or
              </>
            ),
          },
          {
            text: (
              <>
                immediately upon the filing by You in any court or agency
                pursuant to any statute or regulation pertaining to bankruptcy,
                solvency, or payment of debts, of any state or country, a
                petition in bankruptcy or insolvency or for reorganization or
                for any arrangement or for the appointment of a receiver or
                trustee for You, or any of Your assets, or if You will be served
                with an involuntary bankruptcy petition against You, filed in
                any insolvency proceeding, and such petition will not be
                dismissed within sixty (60) days after the filing thereof, or if
                You will propose to or be a party in any liquidation or
                dissolution, or if You make an assignment for the benefit of
                creditors.
              </>
            ),
          },
        ],
      },
      {
        label: "Assignment:",
        text: (
          <>
            You shall not assign the Contract or any part of it without Our
            prior written consent, which consent may be withheld in Our sole
            discretion.
          </>
        ),
      },
      {
        label: "Data Protection:",
        text: (
          <>
            In the provision of the Services, We (as data processor) will be
            expected to process data relating to You (as data controller) and
            Your Customers. The data will cover Customer information with regard
            to the Services, comprising Customer data; including name, billing
            address, delivery address, email, phone.
          </>
        ),
        children: [
          {
            text: (
              <>
                We will:
              </>
            ),
            children: [
              {
                text: (
                  <>
                    only act on Your written instructions (unless required by
                    law to act without such instructions);
                  </>
                ),
              },
              {
                text: (
                  <>
                    ensure that people processing the data are subject to a duty
                    of confidence;
                  </>
                ),
              },
              {
                text: (
                  <>
                    take appropriate measures to ensure the security of
                    processing;
                  </>
                ),
              },
              {
                text: (
                  <>
                    only engage a sub-processor with Your prior consent and a
                    written contract;
                  </>
                ),
              },
              {
                text: (
                  <>
                    assist You in providing subject access and allowing data
                    subjects to exercise their rights under applicable state and
                    federal laws, rules and regulations;
                  </>
                ),
              },
              {
                text: (
                  <>
                    assist You in meeting Your state and federal obligations
                    with respect to the security of processing, the notification
                    of personal data breaches and data protection impact
                    assessments; and
                  </>
                ),
              },
              {
                text: (
                  <>
                    delete all personal data once it is no longer required.
                  </>
                ),
              },
            ],
          },
          {
            text: (
              <>
                Our liability for any breach of these obligations is as defined
                under these Terms, provided however, that nothing within the
                Terms relieves Us of Our own direct responsibilities and
                liabilities under applicable state or federal law, rules or
                regulations.
              </>
            ),
          },
          {
            text: (
              <>
                If We are notified of any complaint within the time period
                provided in these Terms, We will use reasonable efforts to
                investigate the complaint and rectify any proven or agreed issue
                to the reasonable satisfaction of You.
              </>
            ),
          },
        ],
      },
      {
        label: "Interpretation:",
        text: (
          <>
            The singular includes the plural and vice versa, and words
            incorporate one gender include all genders and those of no specific
            or defined gender; headings are for ease of reference only.
          </>
        ),
      },
      {
        label: "Conflict in Terms:",
        text: (
          <>
            If there&apos;s a conflict between these Terms &amp; Conditions and
            the Order Form, the Order Form governs to the extent applicable.
          </>
        ),
      },
      {
        label: "Relationship Between the Parties:",
        text: (
          <>
            The relationship is that of service provider and customer. Nothing
            in this Agreement creates a partnership, joint venture, or agency
            relationship unless otherwise agreed in writing.
          </>
        ),
      },
      {
        label: "No Waiver:",
        text: (
          <>
            Our failure or delay to exercise a right or power under these Terms
            of Service shall not operate as a waiver thereof, nor shall any
            single or partial exercise of a right or power preclude any other
            future exercise thereof. Waivers must be in Writing and signed.
          </>
        ),
      },
    ],
  },
  {
    id: "warehousing",
    title: "Warehousing",
    lead: (
      <>
        If You engage Warehousing Services, the following provisions will apply
        and are incorporated into these Terms and Conditions as if fully set
        forth herein.
      </>
    ),
    clauses: [
      {
        label: "Title to Goods:",
        text: (
          <>
            Unless otherwise agreed in formal writing, title to Goods will
            remain with You. Notwithstanding anything herein, nothing in this
            Section shall be deemed to waive or otherwise limit any lien rights
            that We may have with respect to the Goods under applicable law
            and/or these Terms.
          </>
        ),
      },
      {
        label: "Liability for Mis-Shipment:",
        text: (
          <>
            We shall have no liability for any mis-shipment of Goods except as
            expressly agreed upon in a written contract.
          </>
        ),
      },
      {
        label: "Temperature and Humidity Levels:",
        text: (
          <>
            Unless otherwise agreed to in writing by Us, We do not represent,
            warrant or guarantee that any Warehouse Site(s) will maintain a
            specific temperature range or humidity level, nor shall We be liable
            for any fluctuations.
          </>
        ),
      },
      {
        label: "Right to Store Goods:",
        text: (
          <>
            You represent and warrant that You are lawfully in possession of the
            Goods and have the right and authority to store the Goods with Us.
            You further represent and warrant that You will not use the
            Warehousing Site(s) to store Goods that are illegal, or that are
            dangerous, hazardous, harmful, or unsafe unless you have provided
            prior written notice to Us, and We have agreed in writing to accept
            such Goods.
          </>
        ),
      },
      {
        label: "Subcontractors:",
        text: (
          <>
            We may at our discretion appoint Affiliates or third-party vendor
            subcontractors for all or portions of the Warehousing Services
            performed under these Terms.
          </>
        ),
        children: [
          {
            text: (
              <>
                We may disclose to Affiliates or third-party vendors any
                confidential information and shipping information reasonably
                necessary to perform the Services.
              </>
            ),
          },
        ],
      },
      {
        label: "Import and Export Laws:",
        text: (
          <>
            The Parties acknowledge and agree that all activities hereunder,
            including the export, re-export, import, transshipment, transfer,
            release, delivery, or pickup of all Goods, as well as any software
            and technology provided to Us by You or on behalf of You. are
            subject to all applicable U.S. and non-U.S. laws, including any
            statutes, executive orders, regulations, governmental agency
            decisions, judicial decisions, or any other written decrees that
            have the force and effect of law in the country in question
            governing the import and export of Goods, Software, and Technology,
            including, but not limited to, laws concerning exports and economic
            sanctions, and customs Laws.
          </>
        ),
        children: [
          {
            text: (
              <>
                You agree:
              </>
            ),
            children: [
              {
                text: (
                  <>
                    to act as the importer, exporter, or other principal party
                    (as the case may be) under all Import and Export Laws;
                  </>
                ),
              },
              {
                text: (
                  <>
                    to act solely responsible for complying with all Import and
                    Export Laws applicable to the export, re-export, import,
                    transshipment, transfer, or release of any Goods, Software,
                    and Technology from any country;
                  </>
                ),
              },
            ],
          },
        ],
      },
      {
        label: "Recall of Goods.",
        text: (
          <>
            You shall promptly notify Us of any recalls or market withdrawals
            for which are the subject of Warehousing under these Terms. You are
            responsible for determining the necessity, scope, and procedures for
            any recall of Goods, except where required by law or regulation. You
            shall handle all discussions and correspondence with clients and
            regulatory agencies regarding recalls of Goods including
            manufacturing defects or safety issues related to Goods. We may
            support You with recalls of Goods at Your sole expense based on
            ad-hoc labor rates. The Parties shall agree in writing to recall
            support activities.
          </>
        ),
      },
      {
        label: "Right to Limit Quantities and Right to Removal of Goods:",
        text: (
          <>
            We reserve the right to limit quantities of Goods tendered for
            Warehousing Services. You must affect removal of Goods from Our
            care, custody and/or control within the time specified by Us. In the
            event You fail to effect removal of Goods upon Our notice, We may in
            our discretion take any commercially reasonable action, including,
            but not limited to, sale, destruction or disposal of the Goods.
          </>
        ),
      },
      {
        label: "Contractual Lien and Right to Sell:",
        text: (
          <>
            We shall have a general and spending lien on any and all Goods in
            our possession, custody and/or control for any and all Fees,
            advances, claims, costs, freight charges, duties, surcharges,
            expenses, debts or other liabilities or money due and payable to Us
            by You, whether or not relating to the Goods being subject to lien.
          </>
        ),
        children: [
          {
            text: (
              <>
                We shall have the right to sell the Goods at public or private
                sale not less than 30 days after having given written notice
                thereof to You; and You shall be liable for all costs and fees
                incurred by Us in the lien and lien sale of the Goods.
              </>
            ),
          },
          {
            text: (
              <>
                We also reserve all other rights allowed by law to recover
                unpaid amounts.
              </>
            ),
          },
        ],
      },
      {
        label: "Right to Suspend Service and to Recover Costs of Collection:",
        text: (
          <>
            In the event payment is not made when due, We reserves the right in
            our sole discretion to suspend all services and all amounts owed
            shall immediately become due and payable. We will further be
            entitled to all costs of collection, including reasonable
            attorneys&rsquo; fees.
          </>
        ),
      },
    ],
  },
];

const sections: LegalSection[] = [
  {
    id: "definitions",
    title: "Definitions",
    content: (
      <dl className="legal-definitions">
        {definitions.map(({ term, meaning }) => (
          <div key={term}>
            <dt>{term}</dt>
            <dd>{meaning}</dd>
          </div>
        ))}
      </dl>
    ),
  },
  // Definitions is section 1, so the first of these is section 2
  ...termsSections.map(({ id, title, lead, clauses }, index) => ({
    id,
    title,
    content: (
      <>
        {lead && <p>{lead}</p>}
        <Clauses section={index + 2} items={clauses} />
      </>
    ),
  })),
];

export default function TermsAndConditionsPage() {
  return (
    <LegalPage
      current="/terms"
      title="Terms and Conditions"
      accent="of Contract &amp; Use"
      updated="March 2026"
      preamble={
        <>
          <p>
            This website is operated by Global American LLC. Throughout the
            site, the terms &ldquo;we&rdquo;, &ldquo;us&rdquo; and
            &ldquo;our&rdquo; refers to Global American LLC, its subsidiaries,
            partners, affiliates, and various other entities used to operate
            locally in different countries. Global American LLC offers this
            website, including all information, tools and services available
            from this site to you, the user, conditioned upon your acceptance of
            all terms, conditions, policies and notices stated here.
          </p>
          <p>
            Please note that We reserve the right to refuse service for
            legitimate business, legal, or safety reasons, including, but not
            limited to, violations of U.S. international shipping regulations,
            fraudulent activity, or failure to provide required documentation.
          </p>
          <p>
            By visiting our site and/or purchasing something from us, you engage
            in our &ldquo;Service&rdquo; and agree to be bound by the following
            terms and conditions (&ldquo;Terms of Service&rdquo;,
            &ldquo;Terms&rdquo;), including those additional terms and
            conditions and policies referenced herein. &ldquo;You&rdquo; means
            in the case of a person accepting these Terms (as defined below) on
            its own behalf, such person, or in the case of a person accepting
            these Terms on behalf of a business or other entity, the business or
            other entity for which such person is accepting these Terms. These
            Terms of Service form a legally binding agreement, and apply to all
            users of the site, including without limitation users who are
            browsers, vendors, customers, merchants, and/or contributors of
            content.
          </p>
          <p>
            <strong>
              PLEASE READ THESE TERMS OF SERVICE CAREFULLY BEFORE USING.
            </strong>
          </p>
          <p>
            <strong>
              IF YOU DO NOT AGREE TO THESE TERMS, DO NOT USE THE SERVICES.
            </strong>
          </p>
        </>
      }
      sections={sections}
    />
  );
}
