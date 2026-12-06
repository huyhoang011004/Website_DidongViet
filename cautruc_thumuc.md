# Cấu trúc thư mục Dự án Di Động Việt

## Frontend (Next.js)
```
fe_didongviet_nextjs
├── src
│   ├── app
│   │   ├── (auth)
│   │   │   ├── forgot-password
│   │   │   │   └── page.tsx
│   │   │   ├── google-login
│   │   │   │   └── page.tsx
│   │   │   ├── login
│   │   │   │   └── page.tsx
│   │   │   ├── resend-otp
│   │   │   │   └── page.tsx
│   │   │   ├── reset-password
│   │   │   │   └── page.tsx
│   │   │   ├── signup
│   │   │   │   └── page.tsx
│   │   │   └── verify-otp
│   │   │       └── page.tsx
│   │   ├── (shop)
│   │   │   ├── (category)
│   │   │   │   ├── [categorySlug]
│   │   │   │   │   ├── [productSlug]
│   │   │   │   │   │   └── page.tsx
│   │   │   │   │   └── page.tsx
│   │   │   │   └── trade-in
│   │   │   │       └── page.tsx
│   │   │   ├── blogs
│   │   │   │   ├── [slug]
│   │   │   │   │   └── page.tsx
│   │   │   │   └── page.tsx
│   │   │   ├── cart
│   │   │   │   └── page.tsx
│   │   │   ├── checkout
│   │   │   │   ├── success
│   │   │   │   │   └── page.tsx
│   │   │   │   └── page.tsx
│   │   │   ├── contact
│   │   │   │   └── page.tsx
│   │   │   ├── profile
│   │   │   │   ├── info
│   │   │   │   │   └── page.tsx
│   │   │   │   ├── orders
│   │   │   │   │   ├── return
│   │   │   │   │   │   └── [id]
│   │   │   │   │   │       └── page.tsx
│   │   │   │   │   ├── review
│   │   │   │   │   │   └── [id]
│   │   │   │   │   │       └── page.tsx
│   │   │   │   │   └── page.tsx
│   │   │   │   ├── vouchers
│   │   │   │   │   └── page.tsx
│   │   │   │   ├── layout.tsx
│   │   │   │   └── page.tsx
│   │   │   ├── search
│   │   │   │   └── page.tsx
│   │   │   ├── track
│   │   │   │   └── page.tsx
│   │   │   ├── vouchers
│   │   │   │   └── page.tsx
│   │   │   ├── layout.tsx
│   │   │   └── page.tsx
│   │   ├── admin
│   │   │   ├── accounts
│   │   │   │   └── page.tsx
│   │   │   ├── analytics
│   │   │   │   └── page.tsx
│   │   │   ├── banners
│   │   │   │   └── page.tsx
│   │   │   ├── blogs
│   │   │   │   └── page.tsx
│   │   │   ├── branches
│   │   │   │   └── page.tsx
│   │   │   ├── categories
│   │   │   │   └── page.tsx
│   │   │   ├── contacts
│   │   │   │   └── page.tsx
│   │   │   ├── flashsales
│   │   │   │   └── page.tsx
│   │   │   ├── inventory
│   │   │   │   └── page.tsx
│   │   │   ├── orders
│   │   │   │   └── page.tsx
│   │   │   ├── products
│   │   │   │   └── page.tsx
│   │   │   ├── student-verifications
│   │   │   │   └── page.tsx
│   │   │   ├── vouchers
│   │   │   │   └── page.tsx
│   │   │   ├── layout.tsx
│   │   │   └── page.tsx
│   │   ├── api
│   │   │   ├── admin
│   │   │   │   └── dashboard-overview
│   │   │   │       └── route.ts
│   │   │   ├── analytics
│   │   │   │   ├── best-selling
│   │   │   │   │   └── route.ts
│   │   │   │   ├── branch-ranking
│   │   │   │   │   └── route.ts
│   │   │   │   ├── chart-data
│   │   │   │   │   └── route.ts
│   │   │   │   ├── low-stock
│   │   │   │   │   └── route.ts
│   │   │   │   ├── old-stock
│   │   │   │   │   └── route.ts
│   │   │   │   ├── order-status
│   │   │   │   │   └── route.ts
│   │   │   │   └── route.ts
│   │   │   ├── auth
│   │   │   │   ├── avatar
│   │   │   │   │   └── route.ts
│   │   │   │   ├── change-password
│   │   │   │   │   └── route.ts
│   │   │   │   ├── logout
│   │   │   │   │   └── route.ts
│   │   │   │   └── me
│   │   │   │       └── route.ts
│   │   │   ├── banners
│   │   │   │   └── upload
│   │   │   │       └── route.ts
│   │   │   ├── branches
│   │   │   │   └── route.ts
│   │   │   ├── cart
│   │   │   │   ├── [productId]
│   │   │   │   │   └── [variantId]
│   │   │   │   │       └── route.ts
│   │   │   │   ├── apply-voucher
│   │   │   │   │   └── route.ts
│   │   │   │   ├── change-variant
│   │   │   │   │   └── route.ts
│   │   │   │   └── route.ts
│   │   │   ├── chatbot
│   │   │   │   └── route.ts
│   │   │   ├── orders
│   │   │   │   ├── [id]
│   │   │   │   │   ├── cancel
│   │   │   │   │   │   └── route.ts
│   │   │   │   │   ├── receive
│   │   │   │   │   │   └── route.ts
│   │   │   │   │   └── return
│   │   │   │   │       └── route.ts
│   │   │   │   └── route.ts
│   │   │   ├── payments
│   │   │   │   ├── momo
│   │   │   │   │   ├── return
│   │   │   │   │   │   └── route.ts
│   │   │   │   │   └── route.ts
│   │   │   │   └── vnpay
│   │   │   │       ├── verify
│   │   │   │       │   └── route.ts
│   │   │   │       └── route.ts
│   │   │   ├── reviews
│   │   │   │   ├── order
│   │   │   │   │   └── [orderId]
│   │   │   │   │       └── route.ts
│   │   │   │   └── product
│   │   │   │       └── [productId]
│   │   │   │           └── route.ts
│   │   │   ├── student-profile
│   │   │   │   ├── me
│   │   │   │   │   └── route.ts
│   │   │   │   ├── update
│   │   │   │   │   └── route.ts
│   │   │   │   └── upload-card
│   │   │   │       └── route.ts
│   │   │   └── vouchers
│   │   │       └── route.ts
│   │   ├── globals.css
│   │   └── layout.tsx
│   ├── components
│   │   ├── chatbot
│   │   │   ├── ChatbotWidget.tsx
│   │   │   ├── ChatbotWindow.tsx
│   │   │   ├── ChatMessage.tsx
│   │   │   ├── ChatProductCard.tsx
│   │   │   ├── QuickButtons.tsx
│   │   │   └── useChatbot.ts
│   │   ├── layout
│   │   │   ├── admin
│   │   │   │   ├── AccessDenied.tsx
│   │   │   │   ├── AdminHeader.tsx
│   │   │   │   ├── AdminLoading.tsx
│   │   │   │   └── AdminSidebar.tsx
│   │   │   ├── footer.tsx
│   │   │   ├── header.tsx
│   │   │   ├── HeaderCartDropdown.tsx
│   │   │   ├── HeaderCategoriesDropdown.tsx
│   │   │   ├── HeaderSearch.tsx
│   │   │   └── HeaderUserDropdown.tsx
│   │   └── ui
│   │       ├── button.tsx
│   │       ├── card.tsx
│   │       ├── command.tsx
│   │       ├── dialog.tsx
│   │       ├── dropdown-menu.tsx
│   │       ├── field.tsx
│   │       ├── input-group.tsx
│   │       ├── input.tsx
│   │       ├── label.tsx
│   │       ├── navigation-menu.tsx
│   │       ├── pagination.tsx
│   │       ├── separator.tsx
│   │       ├── sheet.tsx
│   │       ├── sidebar.tsx
│   │       ├── skeleton.tsx
│   │       ├── table.tsx
│   │       ├── textarea.tsx
│   │       └── tooltip.tsx
│   ├── constants
│   │   ├── category-menu.ts
│   │   ├── contact.ts
│   │   ├── index.ts
│   │   └── menu.ts
│   ├── features
│   │   ├── admin
│   │   │   ├── actions
│   │   │   │   ├── account-actions.ts
│   │   │   │   ├── analytics-actions.ts
│   │   │   │   ├── banner-actions.ts
│   │   │   │   ├── blog-actions.ts
│   │   │   │   ├── branch-actions.ts
│   │   │   │   ├── category-actions.ts
│   │   │   │   ├── contact-actions.ts
│   │   │   │   ├── flashsale-actions.ts
│   │   │   │   ├── inventory-actions.ts
│   │   │   │   ├── order-actions.ts
│   │   │   │   ├── product-actions.ts
│   │   │   │   ├── student-verification-actions.ts
│   │   │   │   └── voucher-actions.ts
│   │   │   ├── components
│   │   │   │   ├── accounts
│   │   │   │   │   ├── AccountFilters.tsx
│   │   │   │   │   ├── AccountHeader.tsx
│   │   │   │   │   ├── AccountTable.tsx
│   │   │   │   │   ├── CreateUserModal.tsx
│   │   │   │   │   ├── DeleteUserModal.tsx
│   │   │   │   │   ├── EditUserModal.tsx
│   │   │   │   │   └── LockUserModal.tsx
│   │   │   │   ├── analytics
│   │   │   │   │   ├── business-charts.tsx
│   │   │   │   │   ├── date-range-picker.tsx
│   │   │   │   │   ├── order-stock-grid.tsx
│   │   │   │   │   └── stats-cards.tsx
│   │   │   │   ├── blogs
│   │   │   │   │   ├── BlogFilters.tsx
│   │   │   │   │   ├── BlogHeader.tsx
│   │   │   │   │   ├── BlogTable.tsx
│   │   │   │   │   ├── CreateBlogModal.tsx
│   │   │   │   │   ├── DeleteBlogModal.tsx
│   │   │   │   │   └── EditBlogModal.tsx
│   │   │   │   ├── branches
│   │   │   │   │   ├── BranchFilters.tsx
│   │   │   │   │   ├── BranchHeader.tsx
│   │   │   │   │   ├── BranchTable.tsx
│   │   │   │   │   ├── CreateBranchModal.tsx
│   │   │   │   │   ├── DeleteBranchModal.tsx
│   │   │   │   │   └── EditBranchModal.tsx
│   │   │   │   ├── categories
│   │   │   │   │   ├── CategoryFilters.tsx
│   │   │   │   │   ├── CategoryFormFields.tsx
│   │   │   │   │   ├── CategoryHeader.tsx
│   │   │   │   │   ├── CategoryTable.tsx
│   │   │   │   │   ├── CreateCategoryModal.tsx
│   │   │   │   │   ├── DeleteCategoryModal.tsx
│   │   │   │   │   └── EditCategoryModal.tsx
│   │   │   │   ├── contacts
│   │   │   │   │   ├── ContactDetailsModal.tsx
│   │   │   │   │   ├── ContactFilters.tsx
│   │   │   │   │   ├── ContactHeader.tsx
│   │   │   │   │   ├── ContactTable.tsx
│   │   │   │   │   └── DeleteContactModal.tsx
│   │   │   │   ├── dashboard
│   │   │   │   │   └── shared
│   │   │   │   │       └── CategorySelectDropdown.tsx
│   │   │   │   ├── inventory
│   │   │   │   │   ├── CreateReceiptModal.tsx
│   │   │   │   │   ├── InventoryFilters.tsx
│   │   │   │   │   ├── InventoryHeader.tsx
│   │   │   │   │   ├── InventoryTable.tsx
│   │   │   │   │   ├── ReceiptsListModal.tsx
│   │   │   │   │   ├── ThresholdEditModal.tsx
│   │   │   │   │   └── UpdateStockModal.tsx
│   │   │   │   ├── orders
│   │   │   │   │   ├── DeleteOrderModal.tsx
│   │   │   │   │   ├── OrderDetailsModal.tsx
│   │   │   │   │   ├── OrderFilters.tsx
│   │   │   │   │   ├── OrderHeader.tsx
│   │   │   │   │   └── OrderTable.tsx
│   │   │   │   ├── products
│   │   │   │   │   ├── CreateProductModal.tsx
│   │   │   │   │   ├── DeleteProductModal.tsx
│   │   │   │   │   ├── EditProductModal.tsx
│   │   │   │   │   ├── ProductFilters.tsx
│   │   │   │   │   ├── ProductFormFields.tsx
│   │   │   │   │   ├── ProductHeader.tsx
│   │   │   │   │   └── ProductTable.tsx
│   │   │   │   ├── student-verifications
│   │   │   │   │   ├── StudentVerificationDetailsModal.tsx
│   │   │   │   │   ├── StudentVerificationFilters.tsx
│   │   │   │   │   ├── StudentVerificationHeader.tsx
│   │   │   │   │   └── StudentVerificationTable.tsx
│   │   │   │   └── vouchers
│   │   │   │       ├── CreateVoucherModal.tsx
│   │   │   │       ├── DeleteVoucherModal.tsx
│   │   │   │       ├── EditVoucherModal.tsx
│   │   │   │       ├── VoucherFilters.tsx
│   │   │   │       ├── VoucherHeader.tsx
│   │   │   │       └── VoucherTable.tsx
│   │   │   ├── hooks
│   │   │   │   ├── useAccount.ts
│   │   │   │   ├── useAnalytics.ts
│   │   │   │   ├── useBlog.ts
│   │   │   │   ├── useBranch.ts
│   │   │   │   ├── useCategory.ts
│   │   │   │   ├── useContact.ts
│   │   │   │   ├── useInventory.ts
│   │   │   │   ├── useOrder.ts
│   │   │   │   ├── useProduct.ts
│   │   │   │   ├── useStudentVerification.ts
│   │   │   │   └── useVoucher.ts
│   │   │   └── utils
│   │   │       ├── admin-utils.ts
│   │   │       └── export-utils.ts
│   │   ├── analytics
│   │   │   └── index.ts
│   │   ├── auth
│   │   │   ├── components
│   │   │   │   ├── forgot-password
│   │   │   │   │   ├── actions.ts
│   │   │   │   │   └── forgot-password-form.tsx
│   │   │   │   ├── google-login
│   │   │   │   │   ├── actions.ts
│   │   │   │   │   └── google-login-callback.tsx
│   │   │   │   ├── login
│   │   │   │   │   ├── actions.ts
│   │   │   │   │   └── login-form.tsx
│   │   │   │   ├── resend-otp
│   │   │   │   │   ├── actions.ts
│   │   │   │   │   └── resend-otp-form.tsx
│   │   │   │   ├── reset-password
│   │   │   │   │   ├── actions.ts
│   │   │   │   │   └── reset-password-form.tsx
│   │   │   │   ├── signup
│   │   │   │   │   ├── actions.ts
│   │   │   │   │   └── signup-form.tsx
│   │   │   │   └── verify-otp
│   │   │   │       ├── actions.ts
│   │   │   │       └── verify-otp-form.tsx
│   │   │   └── index.ts
│   │   ├── cart
│   │   │   ├── actions
│   │   │   │   └── cart-actions.ts
│   │   │   ├── components
│   │   │   │   ├── CartItem.tsx
│   │   │   │   ├── CartSEOAndFAQ.tsx
│   │   │   │   └── VoucherList.tsx
│   │   │   ├── hooks
│   │   │   │   └── useCartStore.ts
│   │   │   └── index.ts
│   │   ├── categories
│   │   │   ├── actions
│   │   │   │   └── category-actions.ts
│   │   │   ├── components
│   │   │   │   ├── BrandFilters.tsx
│   │   │   │   ├── FaqSection.tsx
│   │   │   │   ├── ProductGrid.tsx
│   │   │   │   ├── SeoContent.tsx
│   │   │   │   └── SortBar.tsx
│   │   │   ├── hooks
│   │   │   │   └── useCategory.ts
│   │   │   └── index.ts
│   │   ├── checkout
│   │   │   ├── actions
│   │   │   │   └── checkout-actions.ts
│   │   │   ├── components
│   │   │   │   ├── AddressModal.tsx
│   │   │   │   ├── BranchSelector.tsx
│   │   │   │   ├── checkout-utils.ts
│   │   │   │   ├── CheckoutAddressForm.tsx
│   │   │   │   ├── CheckoutProductList.tsx
│   │   │   │   ├── PaymentMethods.tsx
│   │   │   │   └── PaymentSummary.tsx
│   │   │   ├── hooks
│   │   │   │   ├── useCheckout.ts
│   │   │   │   └── useCheckoutState.ts
│   │   │   └── index.ts
│   │   ├── core
│   │   │   └── index.ts
│   │   ├── home
│   │   │   ├── actions
│   │   │   │   └── shop-actions.ts
│   │   │   ├── components
│   │   │   │   ├── BlogSection.tsx
│   │   │   │   ├── CategoriesMegaMenu.tsx
│   │   │   │   ├── CategoriesSection.tsx
│   │   │   │   ├── CustomerGallery.tsx
│   │   │   │   ├── FlashSaleSection.tsx
│   │   │   │   ├── ProductSection.tsx
│   │   │   │   ├── PromoBanners.tsx
│   │   │   │   ├── RecommendedSection.tsx
│   │   │   │   └── TradeInSection.tsx
│   │   │   └── hooks
│   │   │       └── useShop.ts
│   │   ├── inventory
│   │   │   └── index.ts
│   │   ├── orders
│   │   │   ├── actions
│   │   │   │   ├── orders-actions.ts
│   │   │   │   ├── return-actions.ts
│   │   │   │   └── review-actions.ts
│   │   │   ├── components
│   │   │   │   ├── return
│   │   │   │   │   └── ReturnForm.tsx
│   │   │   │   ├── review
│   │   │   │   │   └── ReviewForm.tsx
│   │   │   │   ├── OrderCard.tsx
│   │   │   │   ├── OrderDetailModal.tsx
│   │   │   │   └── OrderTabs.tsx
│   │   │   ├── hooks
│   │   │   │   ├── useOrders.ts
│   │   │   │   ├── useReturn.ts
│   │   │   │   └── useReview.ts
│   │   │   └── index.ts
│   │   ├── products
│   │   │   ├── actions
│   │   │   │   └── product-detail-actions.ts
│   │   │   ├── components
│   │   │   │   ├── ProductBreadcrumb.tsx
│   │   │   │   ├── ProductDescription.tsx
│   │   │   │   ├── ProductFAQ.tsx
│   │   │   │   ├── ProductGallery.tsx
│   │   │   │   ├── ProductInfo.tsx
│   │   │   │   ├── ProductNews.tsx
│   │   │   │   ├── ProductReviews.tsx
│   │   │   │   ├── ProductSpecs.tsx
│   │   │   │   ├── RelatedProducts.tsx
│   │   │   │   └── StoreStock.tsx
│   │   │   ├── hooks
│   │   │   │   └── useProductDetail.ts
│   │   │   ├── utils
│   │   │   │   └── product-filters.ts
│   │   │   └── index.ts
│   │   └── profile
│   │       ├── actions
│   │       │   ├── info-actions.ts
│   │       │   └── student-actions.ts
│   │       ├── components
│   │       │   ├── AddressesTab.tsx
│   │       │   ├── PasswordTab.tsx
│   │       │   ├── ProfileTab.tsx
│   │       │   └── StudentProfileTab.tsx
│   │       └── hooks
│   │           └── useInfo.ts
│   ├── hooks
│   │   ├── use-mobile.ts
│   │   ├── useHeaderScroll.ts
│   │   └── useHoverDelay.ts
│   ├── lib
│   │   ├── accountService.ts
│   │   ├── api-client.ts
│   │   ├── api.ts
│   │   └── utils.ts
│   ├── types
│   │   ├── auth.d.ts
│   │   ├── blog.d.ts
│   │   ├── contact.d.ts
│   │   ├── order.d.ts
│   │   ├── product.d.ts
│   │   ├── student.d.ts
│   │   └── voucher.d.ts
│   └── middleware.ts
├── .env
├── .env.example
├── .gitignore
├── .prettierrc
├── components.json
├── eslint.config.mjs
├── next-env.d.ts
├── next.config.ts
├── package-lock.json
├── package.json
├── postcss.config.mjs
├── tsconfig.json
└── tsconfig.tsbuildinfo
```

## Backend (Express.js)
```
be_didongviet_expressjs
├── scripts
│   ├── seed-branch-ghn.js
│   └── seed.js
├── src
│   ├── config
│   │   └── db.js
│   ├── middlewares
│   │   ├── auth.middleware.js
│   │   ├── error.middleware.js
│   │   ├── upload.middleware.js
│   │   └── validate.middleware.js
│   ├── modules
│   │   ├── analytics
│   │   │   └── Analytics
│   │   │       ├── analytics.controller.js
│   │   │       ├── analytics.route.js
│   │   │       ├── analytics.service.js
│   │   │       └── analytics.validation.js
│   │   ├── auth-user
│   │   │   ├── Account
│   │   │   │   ├── account.admin.controller.js
│   │   │   │   ├── account.controller.js
│   │   │   │   ├── Account.model.js
│   │   │   │   ├── account.route.js
│   │   │   │   ├── account.service.js
│   │   │   │   ├── account.validation.js
│   │   │   │   └── Address.model.js
│   │   │   ├── Auth
│   │   │   │   ├── auth.route.js
│   │   │   │   ├── auth.service.js
│   │   │   │   ├── auth.validation.js
│   │   │   │   ├── login.auth.controller.js
│   │   │   │   ├── Session.model.js
│   │   │   │   └── signup.auth.controller.js
│   │   │   └── StudentProfile
│   │   │       ├── studentProfile.controller.js
│   │   │       ├── StudentProfile.model.js
│   │   │       ├── studentProfile.route.js
│   │   │       ├── studentprofile.service.js
│   │   │       └── studentprofile.validation.js
│   │   ├── catalog
│   │   │   ├── Category
│   │   │   │   ├── category.admin.controller.js
│   │   │   │   ├── category.controller.js
│   │   │   │   ├── Category.model.js
│   │   │   │   ├── category.route.js
│   │   │   │   ├── category.service.js
│   │   │   │   └── category.validation.js
│   │   │   ├── FlashSale
│   │   │   │   ├── flashSale.admin.controller.js
│   │   │   │   ├── flashSale.controller.js
│   │   │   │   ├── FlashSale.model.js
│   │   │   │   ├── flashSale.route.js
│   │   │   │   ├── flashsale.service.js
│   │   │   │   └── flashsale.validation.js
│   │   │   └── Product
│   │   │       ├── product.admin.controller.js
│   │   │       ├── product.admin.service.js
│   │   │       ├── product.controller.js
│   │   │       ├── Product.model.js
│   │   │       ├── product.route.js
│   │   │       ├── product.service.js
│   │   │       └── product.validation.js
│   │   ├── cms
│   │   │   ├── Banner
│   │   │   │   ├── banner.controller.js
│   │   │   │   ├── Banner.model.js
│   │   │   │   ├── banner.route.js
│   │   │   │   ├── banner.service.js
│   │   │   │   └── banner.validation.js
│   │   │   ├── Blog
│   │   │   │   ├── blog.controller.js
│   │   │   │   ├── Blog.model.js
│   │   │   │   ├── blog.route.js
│   │   │   │   ├── blog.service.js
│   │   │   │   └── blog.validation.js
│   │   │   ├── Contact
│   │   │   │   ├── contact.controller.js
│   │   │   │   ├── contact.model.js
│   │   │   │   ├── contact.route.js
│   │   │   │   ├── contact.service.js
│   │   │   │   └── contact.validation.js
│   │   │   └── Review
│   │   │       ├── review.controller.js
│   │   │       ├── Review.model.js
│   │   │       ├── review.route.js
│   │   │       ├── review.service.js
│   │   │       └── review.validation.js
│   │   ├── fulfillment
│   │   │   ├── Branch
│   │   │   │   ├── branch.controller.js
│   │   │   │   ├── Branch.model.js
│   │   │   │   ├── branch.route.js
│   │   │   │   ├── branch.service.js
│   │   │   │   └── branch.validation.js
│   │   │   ├── GHN
│   │   │   │   ├── ghn.controller.js
│   │   │   │   ├── ghn.route.js
│   │   │   │   ├── ghn.service.js
│   │   │   │   └── ghn.validation.js
│   │   │   └── Inventory
│   │   │       ├── inventory.admin.controller.js
│   │   │       ├── inventory.admin.service.js
│   │   │       ├── Inventory.model.js
│   │   │       ├── inventory.route.js
│   │   │       ├── inventory.service.js
│   │   │       ├── inventory.validation.js
│   │   │       └── StockReceipt.model.js
│   │   └── sales
│   │       ├── Cart
│   │       │   ├── cart.admin.controller.js
│   │       │   ├── cart.controller.js
│   │       │   ├── Cart.model.js
│   │       │   ├── cart.route.js
│   │       │   ├── cart.service.js
│   │       │   └── cart.validation.js
│   │       ├── Order
│   │       │   ├── order.controller.js
│   │       │   ├── Order.model.js
│   │       │   ├── order.route.js
│   │       │   ├── order.service.js
│   │       │   └── order.validation.js
│   │       ├── Payment
│   │       │   ├── payment.controller.js
│   │       │   ├── payment.route.js
│   │       │   ├── payment.service.js
│   │       │   └── payment.validation.js
│   │       └── Voucher
│   │           ├── voucher.admin.controller.js
│   │           ├── Voucher.model.js
│   │           ├── voucher.route.js
│   │           ├── voucher.service.js
│   │           ├── voucher.user.controller.js
│   │           └── voucher.validation.js
│   ├── routes
│   │   └── index.js
│   ├── utils
│   │   ├── addressHelper.js
│   │   ├── compressMedia.js
│   │   ├── discountHelper.js
│   │   ├── emailService.js
│   │   ├── slugify.js
│   │   └── voucherHelper.js
│   └── app.js
├── testApi
│   ├── Account_API.postman_collection.json
│   ├── Auth_API.postman_collection.json
│   ├── Blog_API.postman_collection.json
│   ├── Branch_API.postman_collection.json
│   ├── Cart_API.postman_collection.json
│   ├── Category_API.postman_collection.json
│   ├── Contact_API.postman_collection.json
│   ├── Order_API.postman_collection.json
│   ├── Product_API.postman_collection.json
│   ├── Review_API.postman_collection.json
│   ├── StudentProfile_API.postman_collection.json
│   └── Voucher_API.postman_collection.json
├── .env
├── .env.example
├── .gitignore
├── package-lock.json
├── package.json
├── README.md
├── server.js
├── TESTCASES.md
└── txtfile.cjs
```
