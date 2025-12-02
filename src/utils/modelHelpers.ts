import { logger } from "../config/logger.js";

/**
 * Generate key from bpp_id and domain
 * @param bppId - BPP ID from the payload
 * @param domain - Domain from the payload
 * @returns Combined key string
 */
export interface PayloadContext {
  bppId: string;
  domain: string;
  bapId?: string;
}

export const generateKey = ({
  bppId,
  domain,
  bapId,
}: PayloadContext): string => {
  const normalizedBapId = bapId ? `_${bapId}` : "";
  return `${bppId}_${domain}${normalizedBapId}`;
};

export const extractPayloadContext = (
  payload: Record<string, unknown>
): PayloadContext | null => {
  try {
    const context = payload.context as Record<string, unknown> | undefined;
    if (!context) {
      return null;
    }

    const bppId = context.bpp_id as string | undefined;
    const domain = context.domain as string | undefined;
    const bapId = context.bap_id as string | undefined;

    if (!bppId || !domain) {
      return null;
    }

    return { bppId, domain, bapId };
  } catch (error) {
    logger.error("Error extracting catalog context", {
      error: error instanceof Error ? error.message : "Unknown error",
    });
    return null;
  }
};

export const isBuyerSpecific = (
  context: PayloadContext | null,
  subscriberId?: string
): boolean => {
  if (!context || !context.bapId || !subscriberId) {
    return false;
  }
  return context.bapId !== subscriberId;
};

export const flattenPayload = (payload: any) => {
  // payload = {
  //   context: {
  //     action: "on_search",
  //     bap_id: "dev-automation.ondc.org",
  //     bap_uri:
  //       "https://dev-automation.ondc.org/api-service/ONDC:RET12/1.2.5/buyer",
  //     domain: "ONDC:RET12",
  //     city: "std:080",
  //     country: "IND",
  //     message_id: "fd1fc41a-e623-4c62-b7b9-abd86fbdc1ae",
  //     timestamp: "2025-11-28T04:56:45.895Z",
  //     transaction_id: "d1996b2b-fa95-49f4-8f73-727095f7a9ad",
  //     core_version: "1.2.5",
  //     ttl: "PT30S",
  //     bpp_id: "dev-automation.ondc.org",
  //     bpp_uri:
  //       "https://dev-automation.ondc.org/api-service/ONDC:RET12/1.2.5/seller",
  //   },
  //   message: {
  //     catalog: {
  //       "bpp/fulfillments": [
  //         {
  //           id: "ful-001",
  //           type: "Delivery",
  //         },
  //         {
  //           id: "ful-002",
  //           type: "Self-Pickup",
  //         },
  //       ],
  //       "bpp/descriptor": {
  //         name: "Automation BPP 1",
  //         symbol: "https://example.com/logo1.png",
  //         short_desc: "This is Automation BPP 1",
  //         long_desc: "This BPP is used for automation testing purposes 1",
  //         images: ["https://example.com/image1.png"],
  //         tags: [
  //           {
  //             code: "bpp_terms",
  //             list: [
  //               {
  //                 code: "np_type",
  //                 value: "MSN",
  //               },
  //             ],
  //           },
  //         ],
  //       },
  //       "bpp/providers": [
  //         {
  //           id: "NSUyMzUlMjM1",
  //           time: {
  //             label: "enable",
  //             timestamp: "2025-11-26T14:22:44.789Z",
  //           },
  //           rating: "1",
  //           ttl: "P1D",
  //           descriptor: {
  //             name: "Mock Store 0",
  //             symbol: "https://example.com/store-logo_0.png",
  //             short_desc: "This is Mock Store number 0",
  //             long_desc:
  //               "This store is used for automation testing purposes. Store number: 0",
  //             images: ["https://example.com/store-image_0.png"],
  //           },
  //           fulfillments: [
  //             {
  //               id: "ful-001",
  //               type: "Delivery",
  //               contact: {
  //                 phone: "0094663700",
  //                 email: "mockstore0@example.com",
  //               },
  //             },
  //             {
  //               id: "ful-002",
  //               type: "Self-Pickup",
  //               contact: {
  //                 phone: "0094663900",
  //                 email: "mockstore0@example.com",
  //               },
  //             },
  //           ],
  //           locations: [
  //             {
  //               id: "loc-155",
  //               time: {
  //                 label: "enable",
  //                 timestamp: "2025-11-26T14:22:44.789Z",
  //                 days: "1,2,3,4,5,6,7",
  //                 schedule: {
  //                   holidays: [],
  //                 },
  //                 range: {
  //                   start: "0000",
  //                   end: "2359",
  //                 },
  //               },
  //               gps: "10.129076,27.825803",
  //               address: {
  //                 street: "1 & 2,AMAR JYOTI CHS.BLDG.,OPP.NAND KRIPA HALL",
  //                 locality: "ANDHERI FOUR BUNGLOW AMAR JYOTI CHS",
  //                 city: "mock-seller-city",
  //                 state: "mock-state",
  //                 area_code: "160043",
  //               },
  //               circle: {
  //                 gps: "10.129076,27.825803",
  //                 radius: {
  //                   unit: "km",
  //                   value: "3",
  //                 },
  //               },
  //             },
  //           ],
  //           items: [
  //             {
  //               id: "item-148",
  //               time: {
  //                 label: "enable",
  //                 timestamp: "2025-01-08T07:30:00.000Z",
  //               },
  //               parent_item_id: "V1",
  //               descriptor: {
  //                 name: "Updated fruits and vegetable",
  //                 code: "1:XXXXXXXXXXXXX",
  //                 symbol: "https://snp.com/images/i1.png",
  //                 short_desc: "Plain Atta",
  //                 long_desc: "Plain Atta",
  //                 images: ["https://snp.com/images/i1.png"],
  //               },
  //               quantity: {
  //                 unitized: {
  //                   measure: {
  //                     unit: "kilogram",
  //                     value: "1",
  //                   },
  //                 },
  //                 available: {
  //                   count: "99",
  //                 },
  //                 maximum: {
  //                   count: "99",
  //                 },
  //               },
  //               price: {
  //                 currency: "INR",
  //                 value: "65.00",
  //                 maximum_value: "65.00",
  //               },
  //               category_id: "Atta, Flours and Sooji",
  //               fulfillment_id: "F1",
  //               location_id: "L1",
  //               "@ondc/org/returnable": true,
  //               "@ondc/org/cancellable": true,
  //               "@ondc/org/return_window": "PT1H",
  //               "@ondc/org/seller_pickup_return": true,
  //               "@ondc/org/time_to_ship": "PT45M",
  //               "@ondc/org/available_on_cod": false,
  //               "@ondc/org/contact_details_consumer_care":
  //                 "Ramesh,ramesh@abc.com,18004254444",
  //               "@ondc/org/statutory_reqs_packaged_commodities": {
  //                 manufacturer_or_packer_name: "ITC",
  //                 manufacturer_or_packer_address:
  //                   "ITC Quality Care Cell,P.O Box No.592,Bangalore-560005",
  //                 common_or_generic_name_of_commodity: "Ashirwad Atta",
  //                 net_quantity_or_measure_of_commodity_in_pkg: "1kg",
  //                 month_year_of_manufacture_packing_import: "01/2025",
  //               },
  //               "@ondc/org/statutory_reqs_prepackaged_food": {
  //                 nutritional_info:
  //                   "Energy(KCal)-(per 100kg) 420,(per serving 50g)250;Protein(g)-(per 100kg) 12,(per serving 50g) 6",
  //                 additives_info: "Preservatives,Artificial Colours",
  //                 brand_owner_FSSAI_license_no: "12345678901234",
  //                 other_FSSAI_license_no: "12345678901234",
  //                 importer_FSSAI_license_no: "12345678901234",
  //               },
  //               tags: [
  //                 {
  //                   code: "origin",
  //                   list: [
  //                     {
  //                       code: "country",
  //                       value: "IND",
  //                     },
  //                   ],
  //                 },
  //                 {
  //                   code: "image",
  //                   list: [
  //                     {
  //                       code: "type",
  //                       value: "back_image",
  //                     },
  //                     {
  //                       code: "url",
  //                       value: "https://snp.com/images/i1_back_image.png",
  //                     },
  //                   ],
  //                 },
  //                 {
  //                   code: "veg_nonveg",
  //                   list: [
  //                     {
  //                       code: "veg",
  //                       value: "yes",
  //                     },
  //                   ],
  //                 },
  //               ],
  //             },
  //             {
  //               id: "item-149",
  //               descriptor: {
  //                 name: "Mock Item 0:1",
  //                 short_desc: "This is Mock Item 1 from Store 0",
  //                 code: "1:978020137149",
  //                 long_desc:
  //                   "This item is used for automation testing purposes. Item number: 1 from Store 0",
  //                 images: ["https://example.com/item-image_0_1.png"],
  //                 symbol: "https://example.com/item-logo_0.png",
  //               },
  //               price: {
  //                 currency: "INR",
  //                 value: "149.00",
  //                 maximum_value: "149.00",
  //               },
  //               quantity: {
  //                 unitized: {
  //                   measure: {
  //                     unit: "kilogram",
  //                     value: "5",
  //                   },
  //                 },
  //                 available: {
  //                   count: "99",
  //                 },
  //                 maximum: {
  //                   count: "99",
  //                 },
  //               },
  //               category_id: "Fruits and Vegetables",
  //               rating: "1",
  //               fulfillment_id: "ful-001",
  //               location_id: "loc-155",
  //               "@ondc/org/returnable": false,
  //               "@ondc/org/cancellable": false,
  //               "@ondc/org/return_window": "P1D",
  //               "@ondc/org/seller_pickup_return": false,
  //               "@ondc/org/time_to_ship": "PT5M",
  //               "@ondc/org/available_on_cod": true,
  //               "@ondc/org/contact_details_consumer_care":
  //                 "Ramesh,ramesh@abc.com,18004254444",
  //               time: {
  //                 label: "enable",
  //                 timestamp: "2025-11-26T14:22:44.789Z",
  //               },
  //               tags: [
  //                 {
  //                   code: "origin",
  //                   list: [
  //                     {
  //                       code: "country",
  //                       value: "IND",
  //                     },
  //                   ],
  //                 },
  //                 {
  //                   code: "timing",
  //                   list: [
  //                     {
  //                       code: "day_from",
  //                       value: "1",
  //                     },
  //                     {
  //                       code: "day_to",
  //                       value: "7",
  //                     },
  //                     {
  //                       code: "time_from",
  //                       value: "0000",
  //                     },
  //                     {
  //                       code: "time_to",
  //                       value: "2359",
  //                     },
  //                   ],
  //                 },
  //               ],
  //             },
  //             {
  //               id: "item-150",
  //               descriptor: {
  //                 name: "Mock Item 0:2",
  //                 short_desc: "This is Mock Item 2 from Store 0",
  //                 code: "1:978020137150",
  //                 long_desc:
  //                   "This item is used for automation testing purposes. Item number: 2 from Store 0",
  //                 images: ["https://example.com/item-image_0_2.png"],
  //                 symbol: "https://example.com/item-logo_0.png",
  //               },
  //               price: {
  //                 currency: "INR",
  //                 value: "150.00",
  //                 maximum_value: "150.00",
  //               },
  //               quantity: {
  //                 unitized: {
  //                   measure: {
  //                     unit: "kilogram",
  //                     value: "5",
  //                   },
  //                 },
  //                 available: {
  //                   count: "99",
  //                 },
  //                 maximum: {
  //                   count: "99",
  //                 },
  //               },
  //               category_id: "Fruits and Vegetables",
  //               rating: "1",
  //               fulfillment_id: "ful-001",
  //               location_id: "loc-155",
  //               "@ondc/org/returnable": false,
  //               "@ondc/org/cancellable": false,
  //               "@ondc/org/return_window": "P1D",
  //               "@ondc/org/seller_pickup_return": false,
  //               "@ondc/org/time_to_ship": "PT5M",
  //               "@ondc/org/available_on_cod": true,
  //               "@ondc/org/contact_details_consumer_care":
  //                 "Ramesh,ramesh@abc.com,18004254444",
  //               time: {
  //                 label: "enable",
  //                 timestamp: "2025-11-26T14:22:44.789Z",
  //               },
  //               tags: [
  //                 {
  //                   code: "origin",
  //                   list: [
  //                     {
  //                       code: "country",
  //                       value: "IND",
  //                     },
  //                   ],
  //                 },
  //                 {
  //                   code: "timing",
  //                   list: [
  //                     {
  //                       code: "day_from",
  //                       value: "1",
  //                     },
  //                     {
  //                       code: "day_to",
  //                       value: "7",
  //                     },
  //                     {
  //                       code: "time_from",
  //                       value: "0000",
  //                     },
  //                     {
  //                       code: "time_to",
  //                       value: "2359",
  //                     },
  //                   ],
  //                 },
  //               ],
  //             },
  //           ],
  //           tags: [
  //             {
  //               code: "timing",
  //               list: [
  //                 {
  //                   code: "type",
  //                   value: "All",
  //                 },
  //                 {
  //                   code: "location",
  //                   value: "loc-155",
  //                 },
  //                 {
  //                   code: "day_from",
  //                   value: "1",
  //                 },
  //                 {
  //                   code: "day_to",
  //                   value: "7",
  //                 },
  //                 {
  //                   code: "time_from",
  //                   value: "0000",
  //                 },
  //                 {
  //                   code: "time_to",
  //                   value: "2359",
  //                 },
  //               ],
  //             },
  //             {
  //               code: "serviceability",
  //               list: [
  //                 {
  //                   code: "location",
  //                   value: "loc-155",
  //                 },
  //                 {
  //                   code: "category",
  //                   value: "Fruits and Vegetables",
  //                 },
  //                 {
  //                   code: "type",
  //                   value: "10",
  //                 },
  //                 {
  //                   code: "val",
  //                   value: "3",
  //                 },
  //                 {
  //                   code: "unit",
  //                   value: "km",
  //                 },
  //               ],
  //             },
  //           ],
  //         },
  //         {
  //           id: "I2",
  //           time: {
  //             label: "enable",
  //             timestamp: "2025-11-26T14:22:44.789Z",
  //           },
  //           rating: "1",
  //           ttl: "P1D",
  //           descriptor: {
  //             name: "Mock Store 0",
  //             symbol: "https://example.com/store-logo_0.png",
  //             short_desc: "This is Mock Store number 0",
  //             long_desc:
  //               "This store is used for automation testing purposes. Store number: 0",
  //             images: ["https://example.com/store-image_0.png"],
  //           },
  //           fulfillments: [
  //             {
  //               id: "ful-001",
  //               type: "Delivery",
  //               contact: {
  //                 phone: "0094663700",
  //                 email: "mockstore0@example.com",
  //               },
  //             },
  //             {
  //               id: "ful-002",
  //               type: "Self-Pickup",
  //               contact: {
  //                 phone: "0094663900",
  //                 email: "mockstore0@example.com",
  //               },
  //             },
  //           ],
  //           locations: [
  //             {
  //               id: "loc-155",
  //               time: {
  //                 label: "enable",
  //                 timestamp: "2025-11-26T14:22:44.789Z",
  //                 days: "1,2,3,4,5,6,7",
  //                 schedule: {
  //                   holidays: [],
  //                 },
  //                 range: {
  //                   start: "0000",
  //                   end: "2359",
  //                 },
  //               },
  //               gps: "10.129076,27.825803",
  //               address: {
  //                 street: "1 & 2,AMAR JYOTI CHS.BLDG.,OPP.NAND KRIPA HALL",
  //                 locality: "ANDHERI FOUR BUNGLOW AMAR JYOTI CHS",
  //                 city: "mock-seller-city",
  //                 state: "mock-state",
  //                 area_code: "160043",
  //               },
  //               circle: {
  //                 gps: "10.129076,27.825803",
  //                 radius: {
  //                   unit: "km",
  //                   value: "3",
  //                 },
  //               },
  //             },
  //           ],
  //           items: [
  //             {
  //               id: "item-148",
  //               time: {
  //                 label: "enable",
  //                 timestamp: "2025-01-08T07:30:00.000Z",
  //               },
  //               parent_item_id: "V1",
  //               descriptor: {
  //                 name: "Updated fruits and vegetable",
  //                 code: "1:XXXXXXXXXXXXX",
  //                 symbol: "https://snp.com/images/i1.png",
  //                 short_desc: "Plain Atta",
  //                 long_desc: "Plain Atta",
  //                 images: ["https://snp.com/images/i1.png"],
  //               },
  //               quantity: {
  //                 unitized: {
  //                   measure: {
  //                     unit: "kilogram",
  //                     value: "1",
  //                   },
  //                 },
  //                 available: {
  //                   count: "99",
  //                 },
  //                 maximum: {
  //                   count: "99",
  //                 },
  //               },
  //               price: {
  //                 currency: "INR",
  //                 value: "65.00",
  //                 maximum_value: "65.00",
  //               },
  //               category_id: "Atta, Flours and Sooji",
  //               fulfillment_id: "F1",
  //               location_id: "L1",
  //               "@ondc/org/returnable": true,
  //               "@ondc/org/cancellable": true,
  //               "@ondc/org/return_window": "PT1H",
  //               "@ondc/org/seller_pickup_return": true,
  //               "@ondc/org/time_to_ship": "PT45M",
  //               "@ondc/org/available_on_cod": false,
  //               "@ondc/org/contact_details_consumer_care":
  //                 "Ramesh,ramesh@abc.com,18004254444",
  //               "@ondc/org/statutory_reqs_packaged_commodities": {
  //                 manufacturer_or_packer_name: "ITC",
  //                 manufacturer_or_packer_address:
  //                   "ITC Quality Care Cell,P.O Box No.592,Bangalore-560005",
  //                 common_or_generic_name_of_commodity: "Ashirwad Atta",
  //                 net_quantity_or_measure_of_commodity_in_pkg: "1kg",
  //                 month_year_of_manufacture_packing_import: "01/2025",
  //               },
  //               "@ondc/org/statutory_reqs_prepackaged_food": {
  //                 nutritional_info:
  //                   "Energy(KCal)-(per 100kg) 420,(per serving 50g)250;Protein(g)-(per 100kg) 12,(per serving 50g) 6",
  //                 additives_info: "Preservatives,Artificial Colours",
  //                 brand_owner_FSSAI_license_no: "12345678901234",
  //                 other_FSSAI_license_no: "12345678901234",
  //                 importer_FSSAI_license_no: "12345678901234",
  //               },
  //               tags: [
  //                 {
  //                   code: "origin",
  //                   list: [
  //                     {
  //                       code: "country",
  //                       value: "IND",
  //                     },
  //                   ],
  //                 },
  //                 {
  //                   code: "image",
  //                   list: [
  //                     {
  //                       code: "type",
  //                       value: "back_image",
  //                     },
  //                     {
  //                       code: "url",
  //                       value: "https://snp.com/images/i1_back_image.png",
  //                     },
  //                   ],
  //                 },
  //                 {
  //                   code: "veg_nonveg",
  //                   list: [
  //                     {
  //                       code: "veg",
  //                       value: "yes",
  //                     },
  //                   ],
  //                 },
  //               ],
  //             },
  //             {
  //               id: "item-149",
  //               descriptor: {
  //                 name: "Mock Item 0:1",
  //                 short_desc: "This is Mock Item 1 from Store 0",
  //                 code: "1:978020137149",
  //                 long_desc:
  //                   "This item is used for automation testing purposes. Item number: 1 from Store 0",
  //                 images: ["https://example.com/item-image_0_1.png"],
  //                 symbol: "https://example.com/item-logo_0.png",
  //               },
  //               price: {
  //                 currency: "INR",
  //                 value: "149.00",
  //                 maximum_value: "149.00",
  //               },
  //               quantity: {
  //                 unitized: {
  //                   measure: {
  //                     unit: "kilogram",
  //                     value: "5",
  //                   },
  //                 },
  //                 available: {
  //                   count: "99",
  //                 },
  //                 maximum: {
  //                   count: "99",
  //                 },
  //               },
  //               category_id: "Fruits and Vegetables",
  //               rating: "1",
  //               fulfillment_id: "ful-001",
  //               location_id: "loc-155",
  //               "@ondc/org/returnable": false,
  //               "@ondc/org/cancellable": false,
  //               "@ondc/org/return_window": "P1D",
  //               "@ondc/org/seller_pickup_return": false,
  //               "@ondc/org/time_to_ship": "PT5M",
  //               "@ondc/org/available_on_cod": true,
  //               "@ondc/org/contact_details_consumer_care":
  //                 "Ramesh,ramesh@abc.com,18004254444",
  //               time: {
  //                 label: "enable",
  //                 timestamp: "2025-11-26T14:22:44.789Z",
  //               },
  //               tags: [
  //                 {
  //                   code: "origin",
  //                   list: [
  //                     {
  //                       code: "country",
  //                       value: "IND",
  //                     },
  //                   ],
  //                 },
  //                 {
  //                   code: "timing",
  //                   list: [
  //                     {
  //                       code: "day_from",
  //                       value: "1",
  //                     },
  //                     {
  //                       code: "day_to",
  //                       value: "7",
  //                     },
  //                     {
  //                       code: "time_from",
  //                       value: "0000",
  //                     },
  //                     {
  //                       code: "time_to",
  //                       value: "2359",
  //                     },
  //                   ],
  //                 },
  //               ],
  //             },
  //             {
  //               id: "item-150",
  //               descriptor: {
  //                 name: "Mock Item 0:2",
  //                 short_desc: "This is Mock Item 2 from Store 0",
  //                 code: "1:978020137150",
  //                 long_desc:
  //                   "This item is used for automation testing purposes. Item number: 2 from Store 0",
  //                 images: ["https://example.com/item-image_0_2.png"],
  //                 symbol: "https://example.com/item-logo_0.png",
  //               },
  //               price: {
  //                 currency: "INR",
  //                 value: "150.00",
  //                 maximum_value: "150.00",
  //               },
  //               quantity: {
  //                 unitized: {
  //                   measure: {
  //                     unit: "kilogram",
  //                     value: "5",
  //                   },
  //                 },
  //                 available: {
  //                   count: "99",
  //                 },
  //                 maximum: {
  //                   count: "99",
  //                 },
  //               },
  //               category_id: "Fruits and Vegetables",
  //               rating: "1",
  //               fulfillment_id: "ful-001",
  //               location_id: "loc-155",
  //               "@ondc/org/returnable": false,
  //               "@ondc/org/cancellable": false,
  //               "@ondc/org/return_window": "P1D",
  //               "@ondc/org/seller_pickup_return": false,
  //               "@ondc/org/time_to_ship": "PT5M",
  //               "@ondc/org/available_on_cod": true,
  //               "@ondc/org/contact_details_consumer_care":
  //                 "Ramesh,ramesh@abc.com,18004254444",
  //               time: {
  //                 label: "enable",
  //                 timestamp: "2025-11-26T14:22:44.789Z",
  //               },
  //               tags: [
  //                 {
  //                   code: "origin",
  //                   list: [
  //                     {
  //                       code: "country",
  //                       value: "IND",
  //                     },
  //                   ],
  //                 },
  //                 {
  //                   code: "timing",
  //                   list: [
  //                     {
  //                       code: "day_from",
  //                       value: "1",
  //                     },
  //                     {
  //                       code: "day_to",
  //                       value: "7",
  //                     },
  //                     {
  //                       code: "time_from",
  //                       value: "0000",
  //                     },
  //                     {
  //                       code: "time_to",
  //                       value: "2359",
  //                     },
  //                   ],
  //                 },
  //               ],
  //             },
  //           ],
  //           tags: [
  //             {
  //               code: "timing",
  //               list: [
  //                 {
  //                   code: "type",
  //                   value: "All",
  //                 },
  //                 {
  //                   code: "location",
  //                   value: "loc-155",
  //                 },
  //                 {
  //                   code: "day_from",
  //                   value: "1",
  //                 },
  //                 {
  //                   code: "day_to",
  //                   value: "7",
  //                 },
  //                 {
  //                   code: "time_from",
  //                   value: "0000",
  //                 },
  //                 {
  //                   code: "time_to",
  //                   value: "2359",
  //                 },
  //               ],
  //             },
  //             {
  //               code: "serviceability",
  //               list: [
  //                 {
  //                   code: "location",
  //                   value: "loc-155",
  //                 },
  //                 {
  //                   code: "category",
  //                   value: "Fruits and Vegetables",
  //                 },
  //                 {
  //                   code: "type",
  //                   value: "10",
  //                 },
  //                 {
  //                   code: "val",
  //                   value: "3",
  //                 },
  //                 {
  //                   code: "unit",
  //                   value: "km",
  //                 },
  //               ],
  //             },
  //           ],
  //         },
  //       ],
  //     },
  //   },
  // };

  const cityCode = payload.context.city;
  const domain = payload.context.domain;
  const bap_id = payload.context.bap_id;
  const bpp_id = payload.context.bpp_id;
  const contextTimetamp = payload.context.timestamp;
  const bpp_uri = payload.context.bpp_uri;

  return payload.message.catalog["bpp/providers"].map((provider: any) => {
    const message = {
      catalog: {
        "bpp/fulfillments": payload.message.catalog["bpp/fulfillments"],
        "bpp/descriptor": payload.message.catalog["bpp/descriptor"],
        ["bpp/providers"]: provider,
      },
    };
    return {
      message,
      providerId: provider?.id || "",
      cityCode,
      domain,
      bap_id,
      bpp_id,
      contextTimetamp,
      bpp_uri,
      providerTimestamp: "?",
    };
  });
};
