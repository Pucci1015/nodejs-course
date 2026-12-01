// html-assets/vendor/react.js の入り口: React・ReactDOM（react-dom・react-dom/client・react-dom/server.browser）
import * as React from 'react';
import * as ReactDOM from 'react-dom';
import * as ReactDOMClient from 'react-dom/client';
import * as ReactDOMServer from 'react-dom/server.browser';
globalThis.React = React;
globalThis.ReactDOM = ReactDOM;
globalThis.ReactDOMClient = ReactDOMClient;
globalThis.ReactDOMServer = ReactDOMServer;
