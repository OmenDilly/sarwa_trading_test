# Hosted synthetic Demo server (DEC-036). Never pass provider credentials.
FROM golang:1.26-alpine AS build
WORKDIR /src
COPY go.mod go.sum ./
RUN go mod download
COPY . .
RUN CGO_ENABLED=0 go build -trimpath -ldflags='-s -w' -o /marketd ./cmd/marketd

FROM gcr.io/distroless/static-debian12:nonroot
COPY --from=build /marketd /marketd
ENV MARKET_PUBLIC_DEMO=1 PORT=8080
EXPOSE 8080
USER nonroot:nonroot
ENTRYPOINT ["/marketd"]
