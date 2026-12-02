import { gql } from "@apollo/client";

export const MY_MARKETPLACE_LISTINGS_QUERY = gql`
  query MyMarketplaceListings {
    myMarketplaceListings {
      id
      slug
      title
      listing_type
      status
      price
      currency
      published_at
      cover_url
      is_featured
      boost_ids
    }
  }
`;

export const MY_MARKETPLACE_STORE_QUERY = gql`
  query MyMarketplaceStore {
    myMarketplaceStore {
      id
      slug
      name
    }
  }
`;

export const MY_MARKETPLACE_INQUIRIES_QUERY = gql`
  query MyMarketplaceInquiries {
    myMarketplaceInquiries {
      id
      subject
      status
      createdAt
      listing {
        id
        slug
        title
        cover_url
        seller_user_id
      }
      buyer {
        id
        full_name
      }
      messages {
        id
        body
        sender_user_id
        createdAt
        sender {
          full_name
        }
      }
      digital_delivery_url
    }
  }
`;

export const MARKETPLACE_INQUIRY_QUERY = gql`
  query MarketplaceInquiry($id: ID!) {
    marketplaceInquiry(id: $id) {
      id
      subject
      status
      rental_start_date
      rental_end_date
      digital_delivery_url
      listing {
        id
        slug
        title
        seller_user_id
        listing_type
      }
      buyer {
        id
        full_name
      }
      messages {
        id
        body
        sender_user_id
        createdAt
        sender {
          full_name
        }
      }
    }
  }
`;

export const CREATE_MARKETPLACE_LISTING_MUTATION = gql`
  mutation CreateMarketplaceListing($input: CreateMarketplaceListingInput!) {
    createMarketplaceListing(input: $input) {
      id
      slug
    }
  }
`;

export const UPDATE_MARKETPLACE_LISTING_MUTATION = gql`
  mutation UpdateMyMarketplaceListing(
    $input: UpdateMyMarketplaceListingInput!
  ) {
    updateMyMarketplaceListing(input: $input) {
      id
      slug
    }
  }
`;

export const PUBLISH_MARKETPLACE_LISTING_MUTATION = gql`
  mutation PublishMarketplaceListing($id: ID!) {
    publishMarketplaceListing(id: $id) {
      id
      status
    }
  }
`;

export const UPSERT_MARKETPLACE_STORE_MUTATION = gql`
  mutation UpsertMarketplaceStore($input: UpsertMarketplaceStoreInput!) {
    upsertMarketplaceStore(input: $input) {
      id
      slug
      name
    }
  }
`;

export const CREATE_MARKETPLACE_INQUIRY_MUTATION = gql`
  mutation CreateMarketplaceInquiry($input: CreateMarketplaceInquiryInput!) {
    createMarketplaceInquiry(input: $input) {
      id
    }
  }
`;

export const REPLY_MARKETPLACE_INQUIRY_MUTATION = gql`
  mutation ReplyMarketplaceInquiry($input: ReplyMarketplaceInquiryInput!) {
    replyMarketplaceInquiry(input: $input) {
      id
      status
    }
  }
`;

export const CONFIRM_MARKETPLACE_INQUIRY_MUTATION = gql`
  mutation ConfirmMarketplaceInquiry($inquiry_id: ID!) {
    confirmMarketplaceInquiry(inquiry_id: $inquiry_id) {
      id
      status
      digital_delivery_url
    }
  }
`;

export const CREATE_WANTED_OFFER_MUTATION = gql`
  mutation CreateWantedOffer($input: CreateWantedOfferInput!) {
    createWantedOffer(input: $input) {
      id
    }
  }
`;

export const PLACE_AUCTION_BID_MUTATION = gql`
  mutation PlaceAuctionBid($input: PlaceAuctionBidInput!) {
    placeAuctionBid(input: $input) {
      id
      amount
    }
  }
`;

export const CREATE_MARKETPLACE_REVIEW_MUTATION = gql`
  mutation CreateMarketplaceReview($input: CreateMarketplaceReviewInput!) {
    createMarketplaceReview(input: $input) {
      id
    }
  }
`;

export const REPORT_MARKETPLACE_LISTING_MUTATION = gql`
  mutation ReportMarketplaceListing($input: ReportMarketplaceListingInput!) {
    reportMarketplaceListing(input: $input) {
      id
    }
  }
`;

export const ADD_RENTAL_BLOCK_MUTATION = gql`
  mutation AddMarketplaceRentalBlock(
    $listing_id: ID!
    $input: MarketplaceRentalBlockInput!
  ) {
    addMarketplaceRentalBlock(listing_id: $listing_id, input: $input) {
      id
      start_date
      end_date
      status
    }
  }
`;

export const MARKETPLACE_OFFERS_QUERY = gql`
  query MarketplaceOffersForWanted($wanted_listing_id: ID!) {
    marketplaceOffersForWanted(wanted_listing_id: $wanted_listing_id) {
      id
      message
      offered_price
      status
      createdAt
      seller {
        full_name
        is_verified_seller
        rating_avg
      }
    }
  }
`;

export const MARKETPLACE_BIDS_QUERY = gql`
  query MarketplaceBidsForAuction($auction_listing_id: ID!) {
    marketplaceBidsForAuction(auction_listing_id: $auction_listing_id) {
      id
      amount
      createdAt
      bidder {
        full_name
      }
    }
  }
`;

export const MARKETPLACE_REVIEWS_FOR_SELLER_QUERY = gql`
  query MarketplaceReviewsForSeller($seller_user_id: ID!) {
    marketplaceReviewsForSeller(seller_user_id: $seller_user_id) {
      id
      rating
      body
      createdAt
      reviewer {
        full_name
      }
    }
  }
`;

export const FOLLOW_STORE_MUTATION = gql`
  mutation FollowMarketplaceStore($store_id: ID!) {
    followMarketplaceStore(store_id: $store_id) {
      id
      follower_count
    }
  }
`;

export const MY_MARKETPLACE_PAYMENT_BY_TX_REF_QUERY = gql`
  query MyMarketplacePaymentByTxRef($tx_ref: String!) {
    myMarketplacePaymentByTxRef(tx_ref: $tx_ref) {
      id
      product_type
      product_id
      billing_period
      product_label
      amount
      currency
      payment_status
      chapa_tx_ref
    }
  }
`;

export const INITIATE_MARKETPLACE_PAYMENT_MUTATION = gql`
  mutation InitiateMarketplacePayment(
    $input: InitiateMarketplacePaymentInput!
  ) {
    initiateMarketplacePayment(input: $input) {
      status
      message
      checkout_url
      tx_ref
    }
  }
`;

export const PURCHASE_DIGITAL_PRODUCT_MUTATION = gql`
  mutation PurchaseDigitalProduct($listing_id: ID!) {
    purchaseDigitalProduct(listing_id: $listing_id) {
      status
      message
      checkout_url
      tx_ref
      digital_delivery_url
      purchase {
        id
        payment_status
        amount
        currency
        commission_percent
      }
    }
  }
`;

export const MY_DIGITAL_PURCHASE_BY_LISTING_QUERY = gql`
  query MyDigitalPurchaseByListing($listing_id: ID!) {
    myDigitalPurchaseByListing(listing_id: $listing_id) {
      id
      payment_status
      amount
      currency
      digital_delivery_url
    }
  }
`;

export const MY_DIGITAL_PURCHASE_BY_TX_REF_QUERY = gql`
  query MyDigitalPurchaseByTxRef($tx_ref: String!) {
    myDigitalPurchaseByTxRef(tx_ref: $tx_ref) {
      id
      payment_status
      amount
      currency
      commission_percent
      digital_delivery_url
      listing {
        id
        slug
        title
      }
    }
  }
`;

export const MY_DIGITAL_PURCHASES_QUERY = gql`
  query MyDigitalPurchases {
    myDigitalPurchases {
      id
      listing_id
      payment_status
      amount
      currency
      createdAt
      digital_delivery_url
      listing {
        id
        slug
        title
        cover_url
        listing_type
        price
        currency
        status
      }
    }
  }
`;

export const MARKETPLACE_SELLER_TERMS_QUERY = gql`
  query MarketplaceSellerTerms($listing_type: MarketplaceListingType!) {
    marketplaceSellerTerms(listing_type: $listing_type) {
      listing_type
      version
      title
      body
      accepted
    }
  }
`;

export const ACCEPT_MARKETPLACE_SELLER_TERMS_MUTATION = gql`
  mutation AcceptMarketplaceSellerTerms(
    $listing_type: MarketplaceListingType!
  ) {
    acceptMarketplaceSellerTerms(listing_type: $listing_type) {
      product_accepted
      digital_accepted
      product_version
      digital_version
    }
  }
`;

export const ACCEPT_DIGITAL_LISTING_TERMS_MUTATION = gql`
  mutation AcceptDigitalListingTerms($id: ID!) {
    acceptDigitalListingTerms(id: $id) {
      id
      slug
      status
    }
  }
`;

export const MARKETPLACE_DIGITAL_COMMISSION_PERCENT_QUERY = gql`
  query MarketplaceDigitalCommissionPercent {
    marketplaceDigitalCommissionPercent
  }
`;

export const MARKETPLACE_PRICING_PACKAGES_QUERY = gql`
  query MarketplacePricingPackages(
    $product_type: MarketplacePaymentProductType
  ) {
    marketplacePricingPackages(product_type: $product_type) {
      product_id
      name
      description
      amount
      currency
      billing_period
    }
  }
`;

export const MY_SELLER_WALLET_QUERY = gql`
  query MySellerWallet {
    mySellerWallet {
      id
      currency
      balance
      pending_balance
      lifetime_earnings
      total_withdrawn
      transactions {
        id
        amount
        type
        reference
        description
        status
        created_at
      }
    }
  }
`;

export const MY_SELLER_SAVED_PAYOUT_METHODS_QUERY = gql`
  query MySellerSavedPayoutMethods {
    mySellerSavedPayoutMethods {
      id
      method
      account_name
      account_number_masked
      account_number
      bank_code
      bank_name
      use_count
      last_used_at
    }
  }
`;

export const MY_SELLER_DIGITAL_SALES_QUERY = gql`
  query MySellerDigitalSales {
    mySellerDigitalSales {
      id
      listing_id
      listing_title
      listing_slug
      amount
      commission_amount
      seller_amount
      commission_percent
      currency
      payment_status
      created_at
    }
  }
`;

export const CHAPA_BANKS_QUERY = gql`
  query ChapaBanks {
    chapaBanks {
      id
      name
      code
      account_length
      is_mobile_money
    }
  }
`;

export const REQUEST_SELLER_WITHDRAWAL_MUTATION = gql`
  mutation RequestSellerWithdrawal($input: RequestSellerWithdrawalInput!) {
    requestSellerWithdrawal(input: $input) {
      id
      amount
      status
      account_name
      account_number_masked
      bank_name
      created_at
    }
  }
`;

export const SAVE_SELLER_PAYOUT_METHOD_MUTATION = gql`
  mutation SaveSellerPayoutMethod($input: SaveSellerPayoutMethodInput!) {
    saveSellerPayoutMethod(input: $input) {
      id
      account_name
      account_number_masked
      bank_code
      bank_name
    }
  }
`;

export const DELETE_SELLER_PAYOUT_METHOD_MUTATION = gql`
  mutation DeleteSellerPayoutMethod($id: ID!) {
    deleteSellerPayoutMethod(id: $id)
  }
`;
