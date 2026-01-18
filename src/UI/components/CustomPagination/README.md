# CustomPagination Component

A reusable pagination component following Akinda design system specifications from Figma.

## Design Reference

Figma: [Pagination Component](https://www.figma.com/design/gVDEFHznlmrBj0K3len9FK/Akinda--Full-UX_UI-Design-?node-id=20593-112106&m=dev)

## Features

- ✅ Follows Akinda design system
- ✅ Smart ellipsis for large page counts
- ✅ Previous/Next navigation with icons
- ✅ Hover and active states
- ✅ Accessible with ARIA labels
- ✅ Responsive design
- ✅ Fully typed with TypeScript
- ✅ Styled with React JSS

## Usage

### Basic Example

```tsx
import { CustomPagination } from "../../components/CustomPagination";

function MyComponent() {
  const [currentPage, setCurrentPage] = useState(1);
  const pageSize = 9;
  const totalItems = 100;

  return (
    <CustomPagination
      current={currentPage}
      total={totalItems}
      pageSize={pageSize}
      onChange={setCurrentPage}
    />
  );
}
```

### With API Pagination

```tsx
import { CustomPagination } from "../../components/CustomPagination";

function ArticlesList() {
  const [currentPage, setCurrentPage] = useState(1);
  const [pageSize, setPageSize] = useState(9);

  const { data, isLoading } = useArticles({
    page: currentPage,
    limit: pageSize,
  });

  const pagination = data?.pagination;

  return (
    <>
      {/* Your content */}
      
      {!isLoading && pagination && pagination.total > 0 && (
        <CustomPagination
          current={currentPage}
          total={pagination.total}
          pageSize={pageSize}
          onChange={setCurrentPage}
        />
      )}
    </>
  );
}
```

## Props

| Prop | Type | Required | Description |
|------|------|----------|-------------|
| `current` | `number` | Yes | Current active page (1-indexed) |
| `total` | `number` | Yes | Total number of items |
| `pageSize` | `number` | Yes | Number of items per page |
| `onChange` | `(page: number) => void` | Yes | Callback when page changes |
| `className` | `string` | No | Additional CSS class for wrapper |

## Pagination Logic

The component uses smart ellipsis display logic:

### Few Pages (≤7)
```
[ Previous ] [ 1 ] [ 2 ] [ 3 ] [ 4 ] [ 5 ] [ 6 ] [ 7 ] [ Next ]
```

### Near Start
```
[ Previous ] [ 1 ] [ 2 ] [ 3 ] [ ... ] [ 9 ] [ 10 ] [ Next ]
```

### In Middle
```
[ Previous ] [ 1 ] [ ... ] [ 4 ] [ 5 ] [ 6 ] [ ... ] [ 10 ] [ Next ]
```

### Near End
```
[ Previous ] [ 1 ] [ 2 ] [ ... ] [ 8 ] [ 9 ] [ 10 ] [ Next ]
```

## Design Specifications

### Colors
- **Primary Background**: `#FFFFFF` (Color.background.primary)
- **Hover Background**: `#FAFAFA`
- **Active Background**: `#FAFAFA`
- **Border**: `#D5D7DA` (Color.border.primary)
- **Border Top**: `#E9EAEB` (Color.border.secondary)
- **Text (Inactive)**: `#717680` (Color.text.quaternary[500])
- **Text (Active)**: `#252B37` (Color.text.secondary.hover)
- **Text (Prev/Next)**: `#414651` (Color.text.secondary[700])

### Typography
- **Font Family**: Inter, sans-serif
- **Font Size**: 14px
- **Font Weight**: 600 (Semibold)
- **Line Height**: 20px

### Spacing
- **Button Min Height**: 40px
- **Button Min Width**: 40px
- **Button Padding**: 8px
- **Prev/Next Padding**: 14px 16px
- **Border Radius**: 8px
- **Gap Between Icon & Text**: 6px

### Effects
- **Box Shadow**: `0px 1px 2px 0px rgba(10, 13, 18, 0.05)`
- **Transition**: All 0.2s ease

## Accessibility

- Uses semantic `<button>` elements
- Includes `aria-label` for Previous/Next buttons
- Includes `aria-current="page"` for active page
- Disabled state for Previous/Next when at boundaries
- Keyboard navigation support

## Responsive Behavior

The component is responsive by default:
- Buttons maintain minimum size on mobile
- Text and icons scale appropriately
- Touch-friendly target sizes (40px minimum)

## States

### Default State
- White background
- Gray text color
- Border around button group

### Hover State
- Light gray background (`#FAFAFA`)
- Darker text color

### Active State
- Light gray background (`#FAFAFA`)
- Dark text color
- Cursor set to default

### Disabled State
- 50% opacity
- Not allowed cursor
- No hover effects

## Browser Compatibility

- ✅ Chrome/Edge (latest)
- ✅ Firefox (latest)
- ✅ Safari (latest)
- ✅ Mobile browsers

## Performance

- Uses React.memo for optimization (if needed)
- Minimal re-renders
- No heavy computations
- Smart pagination item generation

## Future Enhancements

Potential improvements for future versions:

- [ ] Page size selector
- [ ] "Go to page" input
- [ ] Total items display
- [ ] Custom range display format
- [ ] Animation between page changes
- [ ] Keyboard shortcuts (e.g., arrow keys)
- [ ] RTL support

## Related Components

- `ArticlesGallery` - Uses CustomPagination for articles list
- `Table` - Could be enhanced with CustomPagination

## Notes

- Page numbers are 1-indexed (not 0-indexed)
- Component handles edge cases (page 1, last page)
- Automatically disables Previous/Next at boundaries
- Smart ellipsis appears only when needed (>7 pages)

