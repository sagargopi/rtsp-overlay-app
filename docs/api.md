# Overlays API (Flask)

- **Base URL**: `http://localhost:5000`
- **Prefix**: `/api/overlays`
- **Content-Type**: `application/json`
- **Errors**: `{ "error": "message" }`

## List Overlays
- **GET** `/api/overlays`
- Response `200 OK`:
```json
[
  {
    "_id": "652f2e...",
    "name": "My Overlay",
    "videoUrl": "https://example.com/live.m3u8",
    "items": [],
    "createdAt": "2025-10-14T09:00:00.000Z",
    "updatedAt": "2025-10-14T09:00:00.000Z"
  }
]
```
## Create Overlay
- **POST** `/api/overlays`
- Request body:
```json
{
  "name": "My Overlay",
  "videoUrl": "https://example.com/live.m3u8",
  "items": [
    {
      "id": "uuid",
      "type": "text",
      "content": "Hello",
      "x": 0.1, "y": 0.1, "w": 0.3, "h": 0.1,
      "color": "#ffffff",
      "opacity": 1,
      "zIndex": 1
    }
  ]
}
```
- Response `201 Created`: created document with `_id`.

## Get One Overlay
- **GET** `/api/overlays/{id}`
- Responses: `200 OK` with document, or `404` when not found.

## Update Overlay
- **PUT** `/api/overlays/{id}`
- Body: Partial of the create body. Any provided field will be updated.
- Response: `200 OK` with updated document, or `404`.

## Delete Overlay
- **DELETE** `/api/overlays/{id}`
- Response: `200 OK` on success, or `404`.

## Data Model (MongoDB)
```ts
{
  _id: ObjectId,
  name: string,
  videoUrl?: string,
  items: {
    id: string,
    type: 'text' | 'image',
    content: string,
    x: number, y: number, w: number, h: number,
    color?: string,
    opacity?: number,
    zIndex?: number
  }[],
  createdAt: string,
  updatedAt: string
}
```
