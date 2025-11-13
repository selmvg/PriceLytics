# PriceLytics Dashboard - Complete Tutorial & Troubleshooting Guide

Welcome! This folder contains comprehensive documentation for the PriceLytics Dashboard project. This guide covers everything from database setup to deployment and common issues.

## 📚 Documentation Index

1. **[01-Database-Setup.md](./01-Database-Setup.md)** - Complete Supabase database setup guide
2. **[02-Project-Structure.md](./02-Project-Structure.md)** - Next.js project structure and architecture
3. **[03-Authentication.md](./03-Authentication.md)** - Authentication setup and configuration
4. **[04-Edge-Functions.md](./04-Edge-Functions.md)** - Supabase Edge Functions (scraper) setup
5. **[05-UI-Components.md](./05-UI-Components.md)** - Frontend components and UI structure
6. **[06-Deployment.md](./06-Deployment.md)** - Deployment guide for production
7. **[07-Common-Bugs.md](./07-Common-Bugs.md)** - Common bugs and their solutions ⚠️

## 🚀 Quick Start

1. **Database Setup**: Start with [01-Database-Setup.md](./01-Database-Setup.md)
2. **Local Development**: Follow [02-Project-Structure.md](./02-Project-Structure.md)
3. **Troubleshooting**: Check [07-Common-Bugs.md](./07-Common-Bugs.md) if you encounter issues

## 🐛 Having Issues?

**Check the troubleshooting guide first**: [07-Common-Bugs.md](./07-Common-Bugs.md)

This guide covers:
- Database schema errors
- Authentication issues
- API errors (403, rate limits)
- Build errors
- Missing columns
- RLS (Row-Level Security) issues
- Foreign key constraint errors

## 📋 Prerequisites

Before starting, make sure you have:
- Node.js 18+ installed
- A Supabase account and project
- Basic knowledge of:
  - SQL
  - TypeScript/JavaScript
  - React/Next.js
  - Git

## 🎯 Project Overview

PriceLytics is a full-stack price tracking application that:
- Tracks Shopee product prices
- Stores price history in Supabase (PostgreSQL)
- Displays price charts and trends
- Sends alerts when prices drop
- Runs automated daily scraping via Edge Functions

## 📖 Reading Order

For new developers, read in this order:
1. Database Setup
2. Project Structure
3. Authentication
4. Edge Functions
5. UI Components
6. Deployment
7. Common Bugs (reference as needed)

## 🔗 External Resources

- [Supabase Documentation](https://supabase.com/docs)
- [Next.js Documentation](https://nextjs.org/docs)
- [Shopee API](https://shopee.ph) (unofficial)

## 💡 Tips

- Always check the Common Bugs guide first when encountering errors
- Keep your database migrations in order
- Test locally before deploying
- Use the manual edit feature if Shopee API is blocked

---

**Last Updated**: 2024
**Project Version**: 1.0.0

